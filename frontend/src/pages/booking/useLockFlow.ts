/**
 * The thin hook that runs the lock-flow machine (issue #268): it holds the
 * machine state, executes the commands the reducer returns against the
 * existing API/wallet functions, and feeds results -- plus the hold
 * countdown, quote refresh and local-deposit polling -- back in as events.
 * All transition decisions live in `lib/lockFlow.ts`; this file only
 * classifies errors into the machine's failure kinds and performs effects.
 *
 * The page keeps the values the machine does not decide with (session,
 * hold payload, local-deposit view, displayed quote) and passes them in;
 * callbacks hand changed values back.
 */
import { useCallback, useEffect, useRef, useState } from "react";

import {
  cancelHold,
  fundDepositWithRetry,
  getBooking,
  getLocalDeposit,
  getQuote,
  lockDeposit,
  openLocalDeposit,
  requestAnchorChallenge,
  simulateLocalDeposit,
  submitLocalDepositTrustline,
  submitSignedTransaction,
  verifyAnchorChallenge,
  type HoldSlotInput,
} from "../../api/hooks";
import { ApiError } from "../../api/client";
import type { BookingView, HoldSlotResponse, LocalDepositView, QuoteResponse } from "../../api/types";
import { localDepositErrorMessage } from "../../components/LocalCurrencyPanel";
import { signInErrorMessage } from "../../components/SignInPanel";
import { ESCROW_UNAVAILABLE_CODE } from "../../lib/escrowConfirmation";
import {
  bookingIdOf,
  formatHoldCountdown,
  initialLockFlowState,
  reduceLockFlow,
  type ClearHoldReason,
  type FlowFailure,
  type LockFlowCommand,
  type LockFlowEvent,
  type LockFlowState,
} from "../../lib/lockFlow";
import { formatMoney } from "../../lib/money";
import { displayedQuoteIsStale, rememberQuote, type DisplayedQuote } from "../../lib/quoteFreshness";
import {
  runTxPipeline,
  type PipelineFailure,
  type PipelineResult,
} from "../../lib/txPipeline";
import { assertMoneyAction, signXdr, type Session } from "../../wallet";

export interface UseLockFlowOptions {
  providerId?: string;
  slotStartsAt?: number;
  /** Issue #359: the staff member picked on the shop page, if any. */
  staffId?: string;
  session?: Session;
  depositQuote?: DisplayedQuote;
  quoteAmount?: string;
  clientEmail: string;
  holdMutation: {
    mutateAsync: (input: HoldSlotInput & { token: string }) => Promise<HoldSlotResponse>;
    isPending: boolean;
  };
  /** Issue #271: session sign-in/out go through the SessionProvider
   * context (passed in by the page), never the wallet module directly. */
  signIn: () => Promise<Session>;
  signOut: () => void;
  onSessionChange: (session: Session | undefined) => void;
  /** Issue #269: called with the fetched booking view before facts seed
   * the machine; return true when the page redirected to the resume
   * route instead (seeding is then skipped, as upstream). */
  onResumeRedirect?: (view: BookingView) => boolean;
  onHoldChange: (hold: HoldSlotResponse | undefined) => void;
  onLocalDepositChange: (view: LocalDepositView | undefined) => void;
  onQuoteChange: (quote: DisplayedQuote) => void;
  onBookingFacts: (view: BookingView) => void;
  onRefetchBooking: () => void;
  onClearHold: (reason: ClearHoldReason) => void;
  onSyncHoldExpiry: (holdExpiresAt: number) => void;
  onResumeRetryAllowed: () => void;
}

const CONNECTION_DROPPED = "Connection dropped. Your deposit is untouched.";

/** The old `describeError`/`handleFlowError` classification, as data. */
export function classifyFlowFailure(error: unknown): FlowFailure {
  if (error instanceof ApiError) {
    if (error.status === 401) return { kind: "unauthorized" };
    switch (error.code) {
      case "HOLD_EXPIRED":
        return { kind: "hold-expired", message: "This hold has expired. The slot may already be taken again." };
      case "SLOT_IN_PAST":
        return { kind: "slot-in-past", message: error.message || CONNECTION_DROPPED };
      case "INTAKE_INCOMPLETE":
        return { kind: "intake-incomplete", message: error.message };
      case "DEPLOY_IN_FLIGHT":
        return { kind: "deploy-in-flight", message: error.message };
      case "DEPOSIT_LANDED":
        return { kind: "deposit-landed" };
      case ESCROW_UNAVAILABLE_CODE:
        return { kind: "escrow-unavailable", message: error.message || CONNECTION_DROPPED };
      case "SHORT_DEPOSIT": {
        const details = error.details as
          | { receivedAmount?: string; requiredAmount?: string; asset?: string }
          | undefined;
        if (details?.receivedAmount && details?.requiredAmount && details?.asset) {
          const received = formatMoney(details.receivedAmount, details.asset);
          const required = formatMoney(details.requiredAmount, details.asset);
          return {
            kind: "fatal",
            message: `The anchor transfer credited ${received} but this booking requires ${required}. The hold remains — you can retry once you've topped up.`,
          };
        }
        return { kind: "fatal", message: error.message || "The anchor transfer did not credit enough." };
      }
      default:
        return { kind: "fatal", message: error.message || CONNECTION_DROPPED };
    }
  }
  return { kind: "fatal", message: CONNECTION_DROPPED };
}

/** Thrown inside a txPipeline callback when the machine attempt that
 * started the pipeline was superseded (signature retry) or the flow moved
 * on (deposit confirmed via poll) before submit: the envelope must not be
 * submitted by the stale run. Executors swallow it -- the current attempt
 * owns the outcome. */
class PipelineAbortedError extends Error {}

/** Map a txPipeline submit failure onto the machine's FlowFailure.
 * Session-expired is always unauthorized. Deploy keeps the pipeline's
 * failure copy (issue #270: network-rejected reason, unknown-outcome
 * warning, service-unavailable, transaction-expired). Fund keeps the
 * machine classification of the cause (upstream rethrows it into the flow
 * error handler: DEPOSIT_LANDED / INTAKE_INCOMPLETE / SHORT_DEPOSIT /
 * escrow-unavailable kinds survive), except an unknown outcome, where the
 * pipeline's do-not-retry-blindly copy replaces the generic message. */
function pipelineSubmitFailure(kind: "deploy" | "fund", failure: PipelineFailure): FlowFailure {
  if (failure.failureClass === "session-expired") return { kind: "unauthorized" };
  if (kind === "deploy") {
    const base = classifyFlowFailure(failure.cause);
    if (base.kind === "escrow-unavailable") {
      return { kind: "escrow-unavailable", message: failure.message };
    }
    return { kind: "fatal", message: failure.message };
  }
  if (failure.failureClass === "connection-lost-unknown-outcome") {
    return { kind: "fatal", message: failure.message };
  }
  return classifyFlowFailure(failure.cause);
}

type HoldAcquireFailure = Extract<LockFlowEvent, { type: "hold-acquire-failed" }>["failure"];

function classifyHoldFailure(error: unknown, mode: "explicit" | "resume"): HoldAcquireFailure {
  if (error instanceof ApiError) {
    if (error.status === 401) return { kind: "unauthorized" };
    if (error.code === "TOO_MANY_HOLDS") {
      return {
        kind: "message",
        message:
          mode === "resume"
            ? "You already have other slots on hold. Continue one from My bookings."
            : "You already have slots on hold. Open My bookings and continue one of those — don't hold a new slot.",
      };
    }
    if (mode === "resume") return { kind: "silent" };
    if (error.code === "SLOT_TAKEN") {
      const details = error.details as { sameDaySlots?: number[] } | undefined;
      return { kind: "message", message: "That slot just went.", sameDaySlots: details?.sameDaySlots ?? [] };
    }
    if (error.code === "SLOT_UNAVAILABLE" || error.code === "PROVIDER_NOT_FOUND") {
      return { kind: "message", message: "That slot isn't available anymore." };
    }
    if (error.code === "SLOT_IN_PAST") {
      return { kind: "message", message: "This slot has already started. Please pick a later slot." };
    }
    return { kind: "message", message: error.message || CONNECTION_DROPPED };
  }
  return mode === "resume" ? { kind: "silent" } : { kind: "message", message: CONNECTION_DROPPED };
}

export function useLockFlow(options: UseLockFlowOptions) {
  const [state, setState] = useState<LockFlowState>(initialLockFlowState);
  const stateRef = useRef(state);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const [localBusy, setLocalBusy] = useState(false);
  const [localNotice, setLocalNotice] = useState<string | undefined>();

  const dispatch = useCallback((event: LockFlowEvent): Promise<unknown[]> => {
    const { state: next, commands } = reduceLockFlow(stateRef.current, event);
    stateRef.current = next;
    setState(next);
    return Promise.all(commands.map((command) => executeRef.current(command)));
  }, []);

  // Issue #270: deploy/fund sign+submit run through runTxPipeline, but the
  // machine still owns the step transitions and attempt ids. A pipeline's
  // submit callback dispatches sign-succeeded (machine -> submitting) and
  // parks its result promise here; the submit command executor then
  // consumes that same result instead of submitting a second time. The
  // fund pipeline additionally spans assertion + build, so its result is
  // parked for the sign-fund executor the build-succeeded dispatch issues.
  const submitResultsRef = useRef(new Map<string, Promise<PipelineResult>>());
  const fundPipelineRef = useRef<
    { unsignedXdr: string; result: Promise<PipelineResult> } | undefined
  >(undefined);

  const dispatchSignSucceeded = useCallback(
    (kind: "deploy" | "fund", attempt: number, signedXdr: string) => {
      void dispatch(
        kind === "deploy"
          ? { type: "deploy-sign-succeeded", attempt, signedXdr }
          : { type: "fund-sign-succeeded", attempt, signedXdr },
      );
    },
    [dispatch],
  );

  /** After a sign+submit pipeline settles: signing-stage failures rest the
   * machine via sign-dismissed (prompt-cancelled / signing stage, as
   * upstream), session-expired also signs out; submit outcomes are the
   * submit executor's job, unless its sign-succeeded dispatch was staled
   * by a signature retry, in which case this (current) attempt issues it. */
  const handleSignPipelineResult = useCallback(
    (kind: "deploy" | "fund", attempt: number, result: PipelineResult) => {
      if (result.status === "done" || result.failure.stage === "submitting") {
        if (result.status !== "done" && result.failure.cause instanceof PipelineAbortedError) return;
        const flow = stateRef.current.flow;
        const stillSigning =
          (kind === "deploy" && flow.status === "deploy-signing" && flow.attempt === attempt) ||
          (kind === "fund" && flow.status === "fund-signing" && flow.attempt === attempt);
        if (stillSigning && result.signedXdr) {
          dispatchSignSucceeded(kind, attempt, result.signedXdr);
        }
        return;
      }
      if (result.failure.cause instanceof PipelineAbortedError) return;
      void dispatch(
        kind === "deploy"
          ? { type: "deploy-sign-dismissed", attempt }
          : { type: "fund-sign-dismissed", attempt },
      );
      if (result.failure.failureClass === "session-expired") {
        void dispatch({ type: "session-expired" });
      }
    },
    [dispatch, dispatchSignSucceeded],
  );

  /** Sign + submit one already-built envelope through the pipeline
   * (deploy confirmation and pending-signature retry, issue #270). */
  const runSignSubmitPipeline = useCallback(
    async (
      kind: "deploy" | "fund",
      attempt: number,
      unsignedXdr: string,
      bookingId: string,
      session: Session,
    ): Promise<PipelineResult> => {
      let resolveResult: (result: PipelineResult) => void = () => {};
      const resultPromise = new Promise<PipelineResult>((resolve) => {
        resolveResult = resolve;
      });
      const result = await runTxPipeline({
        action: kind === "deploy" ? "deploy escrow" : "fund escrow",
        build: async () => ({ unsignedXdr }),
        sign: (xdr) => signXdr(xdr, session.walletAddress),
        submit: async (signedXdr) => {
          const flow = stateRef.current.flow;
          const stillSigning =
            (kind === "deploy" && flow.status === "deploy-signing" && flow.attempt === attempt) ||
            (kind === "fund" && flow.status === "fund-signing" && flow.attempt === attempt);
          if (!stillSigning) throw new PipelineAbortedError();
          submitResultsRef.current.set(`${kind}:${signedXdr}`, resultPromise);
          dispatchSignSucceeded(kind, attempt, signedXdr);
          return submitSignedTransaction(bookingId, signedXdr, session);
        },
      });
      resolveResult(result);
      return result;
    },
    [dispatchSignSucceeded],
  );

  const execute = useCallback(
    async (command: LockFlowCommand): Promise<unknown> => {
      const opts = optionsRef.current;
      const session = opts.session;
      switch (command.type) {
        case "acquire-hold": {
          let activeSession = session;
          if (!activeSession) {
            try {
              activeSession = await opts.signIn();
              opts.onSessionChange(activeSession);
            } catch (error) {
              void dispatch({
                type: "hold-acquire-failed",
                attempt: command.attempt,
                failure: { kind: "message", message: signInErrorMessage(error) },
              });
              return;
            }
            void dispatch({ type: "hold-stage-changed", attempt: command.attempt, stage: "holding" });
          }
          if (!opts.providerId || opts.slotStartsAt === undefined) {
            void dispatch({ type: "hold-acquire-failed", attempt: command.attempt, failure: { kind: "silent" } });
            return;
          }
          try {
            // The fresh token is passed explicitly: `setSession` above only
            // takes effect on the next render.
            const result = await opts.holdMutation.mutateAsync({
              providerId: opts.providerId,
              slotStartsAt: opts.slotStartsAt,
              token: activeSession.token,
              tzOffsetMinutes: new Date().getTimezoneOffset(),
              ...(opts.clientEmail.trim() ? { clientEmail: opts.clientEmail.trim() } : {}),
              renewExpired: command.renewExpired,
              ...(opts.staffId ? { staffId: opts.staffId } : {}),
            });
            if (result.isExpiredHold) {
              void dispatch({ type: "hold-acquire-expired", attempt: command.attempt });
              return;
            }
            opts.onHoldChange(result);
            void dispatch({
              type: "hold-acquired",
              attempt: command.attempt,
              bookingId: result.bookingId,
              holdExpiresAt: result.holdExpiresAt,
            });
          } catch (error) {
            void dispatch({
              type: "hold-acquire-failed",
              attempt: command.attempt,
              failure: classifyHoldFailure(error, command.mode),
            });
          }
          return;
        }
        case "cancel-hold": {
          if (!session) {
            void dispatch({ type: "cancel-hold-failed", attempt: command.attempt, failure: { kind: "unauthorized" } });
            return;
          }
          try {
            await cancelHold(command.bookingId, session);
            void dispatch({ type: "cancel-hold-succeeded", attempt: command.attempt });
          } catch (error) {
            const failure =
              error instanceof ApiError && error.status === 401
                ? ({ kind: "unauthorized" } as const)
                : error instanceof ApiError && error.code === "HOLD_EXPIRED"
                  ? ({ kind: "hold-expired", message: "This hold has expired. The slot may already be taken again." } as const)
                  : ({
                      kind: "message",
                      message: error instanceof ApiError && error.message ? error.message : CONNECTION_DROPPED,
                    } as const);
            void dispatch({ type: "cancel-hold-failed", attempt: command.attempt, failure });
          }
          return;
        }
        case "build-deploy": {
          if (!session) {
            void dispatch({
              type: "deploy-build-failed",
              attempt: command.attempt,
              failure: { kind: "unauthorized" },
              nowMs: Date.now(),
            });
            return;
          }
          try {
            const result = await lockDeposit(command.bookingId, session, command.rebuild, command.anchorQuoteId);
            void dispatch({
              type: "deploy-build-succeeded",
              attempt: command.attempt,
              contractId: result.contractId,
              unsignedXdr: result.deployed ? undefined : result.unsignedXdr,
            });
          } catch (error) {
            void dispatch({
              type: "deploy-build-failed",
              attempt: command.attempt,
              failure: classifyFlowFailure(error),
              nowMs: Date.now(),
            });
          }
          return;
        }
        case "sign-deploy":
        case "sign-fund": {
          const kind = command.type === "sign-deploy" ? "deploy" : "fund";
          if (kind === "fund") {
            void dispatch({ type: "fund-signing-started", attempt: command.attempt });
          }
          const bookingId = bookingIdOf(stateRef.current);
          if (!session || !bookingId) {
            void dispatch(
              kind === "deploy"
                ? { type: "deploy-sign-dismissed", attempt: command.attempt }
                : { type: "fund-sign-dismissed", attempt: command.attempt },
            );
            if (!session) void dispatch({ type: "session-expired" });
            return;
          }
          // The fund build pipeline (assertion -> build -> sign -> submit)
          // is already running this signature; await its result instead of
          // prompting a second time. A signature retry issued while it
          // signs awaits the same result under its new attempt.
          const fundPipeline =
            kind === "fund" && fundPipelineRef.current?.unsignedXdr === command.unsignedXdr
              ? fundPipelineRef.current
              : undefined;
          const result = fundPipeline
            ? await fundPipeline.result
            : await runSignSubmitPipeline(kind, command.attempt, command.unsignedXdr, bookingId, session);
          handleSignPipelineResult(kind, command.attempt, result);
          return;
        }
        case "submit-deploy":
        case "submit-fund": {
          const kind = command.type === "submit-deploy" ? "deploy" : "fund";
          const dispatchSubmitted = () =>
            void dispatch(
              kind === "deploy"
                ? { type: "deploy-submit-succeeded", attempt: command.attempt, nowMs: Date.now() }
                : { type: "fund-submit-succeeded", attempt: command.attempt, nowMs: Date.now() },
            );
          const dispatchSubmitFailed = (failure: FlowFailure) =>
            void dispatch(
              kind === "deploy"
                ? { type: "deploy-submit-failed", attempt: command.attempt, failure }
                : { type: "fund-submit-failed", attempt: command.attempt, failure, nowMs: Date.now() },
            );
          // The pipeline that signed this envelope is already submitting
          // it; consume its result, never submit twice.
          const pipelineResult = submitResultsRef.current.get(`${kind}:${command.signedXdr}`);
          if (pipelineResult) {
            submitResultsRef.current.delete(`${kind}:${command.signedXdr}`);
            const result = await pipelineResult;
            if (result.status === "done") dispatchSubmitted();
            else dispatchSubmitFailed(pipelineSubmitFailure(kind, result.failure));
            return;
          }
          try {
            if (!session) throw Object.assign(new Error("unauthorized"), { status: 401 });
            await submitSignedTransaction(command.bookingId, command.signedXdr, session);
            dispatchSubmitted();
          } catch (error) {
            dispatchSubmitFailed(session ? classifyFlowFailure(error) : { kind: "unauthorized" });
          }
          return;
        }
        case "build-fund": {
          if (!session) {
            void dispatch({
              type: "fund-build-failed",
              attempt: command.attempt,
              failure: { kind: "unauthorized" },
              nowMs: Date.now(),
            });
            return;
          }
          // Issue #270: assertion -> build -> sign -> submit as one
          // pipeline. The machine transitions are dispatched from the
          // callbacks (build-succeeded on build, sign-succeeded on
          // submit), so phases/attempts stay the machine's. Funding moves
          // the deposit too -- a fresh assertion, never the morning's
          // session alone; it is presented to the fund build route only.
          // The maintainer's PR #344 version signs without reusing that
          // assertion token, so `sign` deliberately does not pass it on.
          let resolveResult: (result: PipelineResult) => void = () => {};
          const resultPromise = new Promise<PipelineResult>((resolve) => {
            resolveResult = resolve;
          });
          let signAttempt: number | undefined;
          const result = await runTxPipeline({
            action: "fund escrow",
            assertionScope: () => assertMoneyAction(session),
            build: async (assertionToken) => {
              const built = await fundDepositWithRetry(
                command.bookingId,
                session,
                command.deploySubmittedAtMs,
                assertionToken,
              );
              fundPipelineRef.current = { unsignedXdr: built.unsignedXdr, result: resultPromise };
              void dispatch({
                type: "fund-build-succeeded",
                attempt: command.attempt,
                unsignedXdr: built.unsignedXdr,
              });
              const flow = stateRef.current.flow;
              if (flow.status === "fund-signing" || flow.status === "fund-built") {
                signAttempt = flow.attempt;
              }
              return { unsignedXdr: built.unsignedXdr };
            },
            sign: (unsignedXdr) => {
              const flow = stateRef.current.flow;
              if (flow.status !== "fund-signing" && flow.status !== "fund-built") {
                throw new PipelineAbortedError();
              }
              return signXdr(unsignedXdr, session.walletAddress);
            },
            submit: async (signedXdr) => {
              const flow = stateRef.current.flow;
              if (flow.status !== "fund-signing" && flow.status !== "fund-built") {
                throw new PipelineAbortedError();
              }
              submitResultsRef.current.set(`fund:${signedXdr}`, resultPromise);
              if (signAttempt !== undefined) {
                dispatchSignSucceeded("fund", signAttempt, signedXdr);
              }
              return submitSignedTransaction(command.bookingId, signedXdr, session);
            },
          });
          resolveResult(result);
          if (fundPipelineRef.current?.result === resultPromise) {
            fundPipelineRef.current = undefined;
          }
          if (
            result.status !== "done" &&
            (result.failure.stage === "awaiting-confirmation" || result.failure.stage === "building")
          ) {
            // Assertion/build failures rest via fund-build-failed, keeping
            // the machine's specific kinds (deposit-landed, intake,
            // short-deposit, escrow-unavailable, unauthorized). Signing /
            // submitting outcomes belong to the sign/submit executors.
            void dispatch({
              type: "fund-build-failed",
              attempt: command.attempt,
              failure:
                result.failure.stage === "awaiting-confirmation" &&
                result.failure.failureClass === "prompt-cancelled"
                  ? { kind: "assertion-cancelled" }
                  : classifyFlowFailure(result.failure.cause),
              nowMs: Date.now(),
            });
          }
          return;
        }
        case "fetch-quote": {
          try {
            const quote = await getQuote(command.amount, command.refresh);
            opts.onQuoteChange(rememberQuote(quote));
            void dispatch({ type: "quote-loaded", attempt: command.attempt, quotedAt: quote.quotedAt });
            return quote;
          } catch {
            void dispatch({ type: "quote-refresh-failed", attempt: command.attempt, message: command.failureMessage });
            return undefined;
          }
        }
        case "fetch-local-deposit": {
          if (!session) return;
          try {
            const view = await getLocalDeposit(command.bookingId, session);
            opts.onLocalDepositChange(view);
            void dispatch({ type: "local-deposit-status", status: view.status, holdExpiresAt: view.holdExpiresAt });
          } catch {
            // The last known status stays on screen.
            void dispatch({ type: "local-deposit-poll-failed" });
          }
          return;
        }
        case "fetch-booking-facts": {
          if (!session) return;
          try {
            const view = await getBooking(command.bookingId, session);
            opts.onBookingFacts(view);
            if (opts.onResumeRedirect?.(view)) return;
            void dispatch({
              type: "booking-facts-read",
              contractId: view.contractId,
              deploySubmitted: view.deploySubmitted,
              escrowState: view.escrowState,
              nowMs: Date.now(),
            });
          } catch {
            /* No facts to seed -- the flow keeps its default start. */
          }
          return;
        }
        case "refresh-booking-facts": {
          if (!session) return;
          try {
            opts.onBookingFacts(await getBooking(command.bookingId, session));
          } catch {
            /* the last known facts stay on screen */
          }
          return;
        }
        case "refetch-booking":
          opts.onRefetchBooking();
          return;
        case "clear-hold":
          opts.onClearHold(command.reason);
          return;
        case "sync-hold-expiry":
          opts.onSyncHoldExpiry(command.holdExpiresAt);
          return;
        case "sign-out":
          // Context sign-out clears the session and its cached queries.
          opts.signOut();
          return;
        case "resume-retry-allowed":
          opts.onResumeRetryAllowed();
          return;
      }
    },
    [dispatch, dispatchSignSucceeded, handleSignPipelineResult, runSignSubmitPipeline],
  );
  const executeRef = useRef(execute);
  executeRef.current = execute;

  const flow = state.flow;
  const bookingId = bookingIdOf(state);

  // The hold countdown, ticking every second while a hold exists and is
  // not yet locked -- an event into the machine, which also uses it for
  // idle expiry and the confirming-slow switch.
  const holdExpiresAt = "holdExpiresAt" in flow ? flow.holdExpiresAt : undefined;
  const ticking = holdExpiresAt !== undefined && flow.status !== "confirmed";
  useEffect(() => {
    if (!ticking) return;
    const tick = () =>
      void dispatch({ type: "hold-tick", nowSeconds: Math.floor(Date.now() / 1000), nowMs: Date.now() });
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [dispatch, ticking, bookingId]);

  // Poll the local-currency transfer while it is waiting, so a completed
  // bank transfer surfaces as "Money received" without a reload.
  const paymentStatus = flow.status === "awaiting-payment" ? flow.paymentStatus : undefined;
  const polling =
    paymentStatus === "waiting" || paymentStatus === "paying" || paymentStatus === "needs_trustline";
  useEffect(() => {
    if (!polling) return;
    const interval = setInterval(() => void dispatch({ type: "local-deposit-poll-requested" }), 4000);
    return () => clearInterval(interval);
  }, [dispatch, polling, bookingId]);

  // Restore an in-flight transfer and read the booking's escrow facts once
  // per booking, the moment a hold exists.
  const restoredForRef = useRef<string | undefined>(undefined);
  const factsForRef = useRef<string | undefined>(undefined);
  const hasSession = Boolean(options.session);
  useEffect(() => {
    if (!bookingId) {
      restoredForRef.current = undefined;
      factsForRef.current = undefined;
      return;
    }
    if (!hasSession) return;
    if (restoredForRef.current !== bookingId) {
      restoredForRef.current = bookingId;
      void dispatch({ type: "local-deposit-restore-requested" });
    }
    if (factsForRef.current !== bookingId) {
      factsForRef.current = bookingId;
      void dispatch({ type: "booking-facts-requested" });
    }
  }, [dispatch, bookingId, hasSession]);

  // The indicative quote for the amount on screen. A plain `/quote` read:
  // it cannot create or extend a hold as a side effect.
  const quoteAmount = options.quoteAmount;
  useEffect(() => {
    if (!quoteAmount) return;
    void dispatch({
      type: "quote-refresh-requested",
      amount: quoteAmount,
      refresh: false,
      showBusy: false,
      failureMessage: "We couldn't load the local-currency price.",
    });
  }, [dispatch, quoteAmount]);

  const dismissedLocalNotice = useCallback(
    () =>
      `That didn't go through. The slot is still yours for ${formatHoldCountdown(stateRef.current.holdSecondsLeft)}.`,
    [],
  );

  const applyLocalDepositView = useCallback(
    (view: LocalDepositView) => {
      optionsRef.current.onLocalDepositChange(view);
      void dispatch({ type: "local-deposit-status", status: view.status, holdExpiresAt: view.holdExpiresAt });
    },
    [dispatch],
  );

  /** Issue #254: opens the anchor's SEP-24 page in a popup. A browser that
   * blocks it leaves the panel's own button as the way in; status polling
   * continues either way. */
  const openInteractivePopup = useCallback((url: string): void => {
    const popup = window.open(url, "pactly-anchor-deposit", "width=480,height=720");
    if (!popup) {
      setLocalNotice("Your browser blocked the anchor's payment window. Allow pop-ups, or use the button below.");
      return;
    }
    popup.focus?.();
  }, []);

  /**
   * Before the client can start a deposit, make sure the price on screen
   * is still one the anchor would honour. A failed refresh blocks the
   * deposit entirely -- no anchor call is made with a figure the client
   * was told was old.
   */
  const ensureFreshQuote = useCallback(async (): Promise<QuoteResponse | undefined> => {
    const opts = optionsRef.current;
    if (!opts.quoteAmount) return undefined;
    if (opts.depositQuote && !displayedQuoteIsStale(opts.depositQuote)) {
      return opts.depositQuote.quote;
    }
    const [quote] = await dispatch({
      type: "quote-refresh-requested",
      amount: opts.quoteAmount,
      refresh: Boolean(opts.depositQuote),
      showBusy: true,
      failureMessage: "That price is out of date and we couldn't refresh it. Try again before continuing.",
    });
    return quote as QuoteResponse | undefined;
  }, [dispatch]);

  const ensureAnchorAuth = useCallback(
    async (activeSession: Session, bookingId: string): Promise<boolean> => {
      const challenge = await requestAnchorChallenge(bookingId, activeSession);
      if (challenge.authenticated || !challenge.unsignedXdr) return true;
      const result = await runTxPipeline({
        action: "anchor sign-in",
        build: async () => ({ unsignedXdr: challenge.unsignedXdr }),
        sign: (unsignedXdr) => signXdr(unsignedXdr, activeSession.walletAddress),
        submit: (signedXdr) => verifyAnchorChallenge(bookingId, signedXdr, activeSession),
      });
      if (result.status !== "done") {
        if (result.failure.failureClass === "session-expired") {
          void dispatch({ type: "session-expired" });
        } else {
          setLocalNotice(dismissedLocalNotice());
        }
        return false;
      }
      return true;
    },
    [dismissedLocalNotice, dispatch],
  );

  const applyLocalDepositResponse = useCallback(
    async (
      activeSession: Session,
      bookingId: string,
      result: Awaited<ReturnType<typeof openLocalDeposit>>,
    ): Promise<void> => {
      if ("needsTrustline" in result && result.needsTrustline) {
        setLocalNotice("Getting your account ready");
        let opened: Awaited<ReturnType<typeof submitLocalDepositTrustline>> | undefined;
        const trustlineResult = await runTxPipeline({
          action: "add trustline",
          build: async () => ({ unsignedXdr: result.unsignedXdr }),
          sign: (unsignedXdr) => signXdr(unsignedXdr, activeSession.walletAddress),
          submit: async (signedXdr) => {
            opened = await submitLocalDepositTrustline(
              bookingId,
              signedXdr,
              activeSession,
              optionsRef.current.depositQuote?.quote,
            );
            return opened;
          },
        });
        if (trustlineResult.status !== "done" || !opened) {
          if (trustlineResult.status !== "done" && trustlineResult.failure.failureClass === "session-expired") {
            void dispatch({ type: "session-expired" });
          } else {
            setLocalNotice(dismissedLocalNotice());
          }
          return;
        }
        if ("needsTrustline" in opened && opened.needsTrustline) {
          setLocalNotice("Getting your account ready did not finish. Try again.");
          return;
        }
        applyLocalDepositView(opened);
        if (opened.rail === "sep24" && opened.interactiveUrl) {
          openInteractivePopup(opened.interactiveUrl);
        }
        return;
      }
      applyLocalDepositView(result);
      if (result.rail === "sep24" && result.interactiveUrl) {
        openInteractivePopup(result.interactiveUrl);
      }
    },
    [applyLocalDepositView, dismissedLocalNotice, dispatch, openInteractivePopup],
  );

  const currentHoldAndSession = useCallback((): { bookingId: string; session: Session } | undefined => {
    const opts = optionsRef.current;
    const currentBookingId = bookingIdOf(stateRef.current);
    if (!currentBookingId || !opts.session) return undefined;
    return { bookingId: currentBookingId, session: opts.session };
  }, []);

  const handleLocalError = useCallback(
    (error: unknown) => {
      const message = localDepositErrorMessage(error);
      if (message === "unauthorized") {
        void dispatch({ type: "session-expired" });
        return;
      }
      if (error instanceof ApiError && error.code === "HOLD_EXPIRED") {
        void dispatch({ type: "local-deposit-hold-expired", message });
        return;
      }
      setLocalNotice(message);
    },
    [dispatch],
  );

  const startLocalCurrency = useCallback(async (): Promise<void> => {
    const current = currentHoldAndSession();
    if (!current) return;
    setLocalBusy(true);
    setLocalNotice(undefined);
    void dispatch({ type: "hold-error-cleared" });
    try {
      const quote = await ensureFreshQuote();
      if (!quote) return;
      const authed = await ensureAnchorAuth(current.session, current.bookingId);
      if (!authed) return;
      const result = await openLocalDeposit(current.bookingId, current.session, quote);
      await applyLocalDepositResponse(current.session, current.bookingId, result);
    } catch (error) {
      handleLocalError(error);
    } finally {
      setLocalBusy(false);
    }
  }, [applyLocalDepositResponse, currentHoldAndSession, dispatch, ensureAnchorAuth, ensureFreshQuote, handleLocalError]);

  const handleSimulate = useCallback(async (): Promise<void> => {
    const current = currentHoldAndSession();
    if (!current) return;
    setLocalBusy(true);
    setLocalNotice(undefined);
    try {
      applyLocalDepositView(await simulateLocalDeposit(current.bookingId, current.session));
    } catch (error) {
      const message = localDepositErrorMessage(error);
      if (message === "unauthorized") {
        void dispatch({ type: "session-expired" });
        return;
      }
      setLocalNotice(message);
    } finally {
      setLocalBusy(false);
    }
  }, [applyLocalDepositView, currentHoldAndSession, dispatch]);

  /** Retry a failed local-currency transfer against the *same* hold. */
  const retryFailedDeposit = useCallback(async (): Promise<void> => {
    const current = currentHoldAndSession();
    if (!current) return;
    setLocalBusy(true);
    setLocalNotice(undefined);
    try {
      const result = await fetch(`/api/bookings/${current.bookingId}/deposit/local/retry`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${current.session.token}`,
        },
      }).catch(() => {
        setLocalNotice("Connection error. Try again.");
      });
      if (result?.ok) {
        const data = (await result.json()) as LocalDepositView;
        applyLocalDepositView(data);
        if (data.rail === "sep24" && data.interactiveUrl) {
          openInteractivePopup(data.interactiveUrl);
        }
      }
    } catch (error) {
      const message = localDepositErrorMessage(error);
      if (message === "unauthorized") {
        void dispatch({ type: "session-expired" });
        return;
      }
      setLocalNotice(message);
    } finally {
      setLocalBusy(false);
    }
  }, [applyLocalDepositView, currentHoldAndSession, dispatch, openInteractivePopup]);

  return {
    state,
    dispatch,
    localBusy,
    localNotice,
    clearLocalNotice: useCallback(() => setLocalNotice(undefined), []),
    startLocalCurrency,
    handleSimulate,
    retryFailedDeposit,
    openInteractivePopup,
  };
}
