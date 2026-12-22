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
import { SignInCancelledError, assertMoneyAction, signIn, signOut, signXdr, type Session } from "../../wallet";

export interface UseLockFlowOptions {
  providerId?: string;
  slotStartsAt?: number;
  session?: Session;
  depositQuote?: DisplayedQuote;
  quoteAmount?: string;
  clientEmail: string;
  holdMutation: {
    mutateAsync: (input: HoldSlotInput & { token: string }) => Promise<HoldSlotResponse>;
    isPending: boolean;
  };
  onSessionChange: (session: Session | undefined) => void;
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

  const execute = useCallback(
    async (command: LockFlowCommand): Promise<unknown> => {
      const opts = optionsRef.current;
      const session = opts.session;
      switch (command.type) {
        case "acquire-hold": {
          let activeSession = session;
          if (!activeSession) {
            try {
              activeSession = await signIn();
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
          try {
            if (!session) throw new Error("no session");
            const signedXdr = await signXdr(command.unsignedXdr, session.walletAddress);
            void dispatch({ type: `${kind}-sign-succeeded`, attempt: command.attempt, signedXdr });
          } catch {
            void dispatch({ type: `${kind}-sign-dismissed`, attempt: command.attempt });
          }
          return;
        }
        case "submit-deploy":
        case "submit-fund": {
          const kind = command.type === "submit-deploy" ? "deploy" : "fund";
          try {
            if (!session) throw Object.assign(new Error("unauthorized"), { status: 401 });
            await submitSignedTransaction(command.bookingId, command.signedXdr, session);
            void dispatch({ type: `${kind}-submit-succeeded`, attempt: command.attempt, nowMs: Date.now() });
          } catch (error) {
            void dispatch({
              type: `${kind}-submit-failed`,
              attempt: command.attempt,
              failure: session ? classifyFlowFailure(error) : { kind: "unauthorized" },
              nowMs: Date.now(),
            } as LockFlowEvent);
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
          try {
            // Funding moves the deposit too -- a fresh assertion, never the
            // morning's session alone.
            let assertionToken: string;
            try {
              assertionToken = await assertMoneyAction(session);
            } catch (error) {
              if (error instanceof SignInCancelledError) {
                void dispatch({
                  type: "fund-build-failed",
                  attempt: command.attempt,
                  failure: { kind: "assertion-cancelled" },
                  nowMs: Date.now(),
                });
                return;
              }
              throw error;
            }
            const result = await fundDepositWithRetry(
              command.bookingId,
              session,
              command.deploySubmittedAtMs,
              assertionToken,
            );
            void dispatch({ type: "fund-build-succeeded", attempt: command.attempt, unsignedXdr: result.unsignedXdr });
          } catch (error) {
            void dispatch({
              type: "fund-build-failed",
              attempt: command.attempt,
              failure: classifyFlowFailure(error),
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
          signOut();
          opts.onSessionChange(undefined);
          return;
        case "resume-retry-allowed":
          opts.onResumeRetryAllowed();
          return;
      }
    },
    [dispatch],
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
      let signed: string;
      try {
        signed = await signXdr(challenge.unsignedXdr, activeSession.walletAddress);
      } catch {
        setLocalNotice(dismissedLocalNotice());
        return false;
      }
      await verifyAnchorChallenge(bookingId, signed, activeSession);
      return true;
    },
    [dismissedLocalNotice],
  );

  const applyLocalDepositResponse = useCallback(
    async (
      activeSession: Session,
      bookingId: string,
      result: Awaited<ReturnType<typeof openLocalDeposit>>,
    ): Promise<void> => {
      if ("needsTrustline" in result && result.needsTrustline) {
        setLocalNotice("Getting your account ready");
        let signed: string;
        try {
          signed = await signXdr(result.unsignedXdr, activeSession.walletAddress);
        } catch {
          setLocalNotice(dismissedLocalNotice());
          return;
        }
        const opened = await submitLocalDepositTrustline(
          bookingId,
          signed,
          activeSession,
          optionsRef.current.depositQuote?.quote,
        );
        if ("needsTrustline" in opened && opened.needsTrustline) {
          setLocalNotice("Getting your account ready did not finish. Try again.");
          return;
        }
        applyLocalDepositView(opened);
        return;
      }
      applyLocalDepositView(result);
    },
    [applyLocalDepositView, dismissedLocalNotice],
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
        applyLocalDepositView((await result.json()) as LocalDepositView);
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
  }, [applyLocalDepositView, currentHoldAndSession, dispatch]);

  return {
    state,
    dispatch,
    localBusy,
    localNotice,
    clearLocalNotice: useCallback(() => setLocalNotice(undefined), []),
    startLocalCurrency,
    handleSimulate,
    retryFailedDeposit,
  };
}
