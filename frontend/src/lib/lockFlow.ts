/**
 * The booking lock flow as a pure state machine (issue #268).
 *
 * This module has no React and no network imports. It owns the flow state
 * that used to be spread over `phase`, `pendingSignature`, `flowNotice`,
 * `flowFatalError`, `escrowConfirmation`, `escrowUnavailable`,
 * `needsSignIn` and the ref-based "engine" state in BookingPage: which step
 * the hold -> pay -> deploy -> fund -> confirm sequence is on, which
 * signature (if any) is outstanding, which escrow is being confirmed, and
 * the notice/fatal message belonging to that step.
 *
 * The page and the `useLockFlow` hook keep the *values* the machine does
 * not need to decide transitions with -- the hold payload, the
 * local-deposit view, the displayed quote, the session -- and feed the
 * machine events. Side effects are described as commands returned by the
 * reducer and executed by the hook; every asynchronous command carries an
 * `attempt` id and result events for a superseded attempt are ignored, so
 * a response arriving for a step the user has already retried cannot move
 * the machine.
 *
 * Impossible combinations are unrepresentable: a pending signature exists
 * only on the signing/submitting variants, an escrow confirmation only on
 * `deploy-built`, a `deploySubmittedAtMs` only once a deploy has actually
 * been submitted, and the confirmed variant cannot carry a fatal error.
 * Quote refresh, the hold countdown and session expiry are genuinely
 * orthogonal to the step, so they live in the context beside the variant.
 */

export type PaymentStatus = "none" | "waiting" | "paying" | "needs_trustline" | "received" | "failed";

/** A classified failure, produced by the hook from an API/wallet error.
 * The reducer -- not the hook -- decides what each kind does to the flow. */
export type FlowFailure =
  | { kind: "unauthorized" }
  | { kind: "hold-expired"; message: string }
  | { kind: "slot-in-past"; message: string }
  | { kind: "intake-incomplete"; message: string }
  | { kind: "deploy-in-flight"; message: string }
  | { kind: "deposit-landed" }
  | { kind: "escrow-unavailable"; message: string }
  | { kind: "assertion-cancelled" }
  | { kind: "fatal"; message: string };

interface HoldRef {
  bookingId: string;
  /** UTC epoch seconds. */
  holdExpiresAt: number;
}

interface Notices {
  notice?: string;
  fatalError?: string;
  escrowUnavailable?: boolean;
}

export interface HoldError {
  message: string;
  sameDaySlots?: number[];
}

export type LockFlowVariant =
  | { status: "no-hold"; holdEnded?: boolean; holdCancelled?: boolean; holdError?: HoldError }
  | {
      status: "holding";
      attempt: number;
      mode: "explicit" | "resume";
      stage: "signing-in" | "holding";
      renewExpired?: boolean;
    }
  | ({ status: "cancelling-hold"; attempt: number; paymentStatus: PaymentStatus } & HoldRef)
  | ({ status: "awaiting-payment"; paymentStatus: Exclude<PaymentStatus, "received">; contractId?: string; holdError?: HoldError } & HoldRef & Notices)
  | ({
      status: "ready-to-lock";
      contractId?: string;
      /** Set when a fund step bounced back to idle (intake incomplete /
       * deploy in flight) after a deploy was already submitted: the next
       * lock tap goes straight to funding, as before. */
      deploySubmittedAtMs?: number;
    } & HoldRef & Notices)
  | ({ status: "deploy-building"; attempt: number; rebuild: boolean; contractId?: string } & HoldRef)
  /** The escrow is built and shown for confirmation. `unsignedXdr` is
   * absent when the deploy was already submitted earlier. */
  | ({ status: "deploy-built"; contractId: string; unsignedXdr?: string } & HoldRef)
  | ({ status: "deploy-signing"; attempt: number; contractId: string; unsignedXdr: string; viaRetry?: boolean } & HoldRef)
  | ({ status: "deploy-submitting"; attempt: number; contractId: string; unsignedXdr: string; viaRetry: boolean } & HoldRef)
  /** Deploy submitted, deposit not in it yet: funding is the step left.
   * `pendingFundXdr` is retained after a failed fund submit so the same
   * signature can be re-issued, as the old `pendingSignature` was. */
  | ({
      status: "deploy-submitted";
      contractId: string;
      deploySubmittedAtMs: number;
      pendingFundXdr?: string;
    } & HoldRef & Notices)
  | ({ status: "fund-building"; attempt: number; contractId: string; deploySubmittedAtMs: number } & HoldRef)
  | ({
      status: "fund-built";
      attempt: number;
      contractId: string;
      deploySubmittedAtMs: number;
      unsignedXdr: string;
    } & HoldRef)
  | ({
      status: "fund-signing";
      attempt: number;
      contractId: string;
      deploySubmittedAtMs: number;
      unsignedXdr: string;
    } & HoldRef)
  | ({
      status: "fund-submitting";
      attempt: number;
      contractId: string;
      deploySubmittedAtMs: number;
      unsignedXdr: string;
    } & HoldRef)
  | ({
      status: "confirming";
      contractId?: string;
      deploySubmittedAtMs?: number;
      sinceMs: number;
      slow: boolean;
      notice?: string;
    } & HoldRef)
  | { status: "confirmed"; bookingId: string; contractId?: string }
  /** A deploy submit failed; "Try again" rebuilds the deploy. */
  | ({
      status: "recoverable-failure";
      step: "deploy-submit";
      contractId: string;
      message: string;
      escrowUnavailable?: boolean;
    } & HoldRef)
  /** The hold is gone (expired / slot in the past); nothing to resume. */
  | { status: "fatal-failure"; message: string; escrowUnavailable?: boolean };

export interface QuoteFlowState {
  busy: boolean;
  error?: string;
  /** `quotedAt` of the quote on screen; passed to the lock call. */
  quotedAt?: number;
  attemptSeq: number;
  pendingAttempt?: number;
}

export interface LockFlowState {
  flow: LockFlowVariant;
  /** Monotonic id source for async commands; stale results are dropped. */
  attemptSeq: number;
  quote: QuoteFlowState;
  holdSecondsLeft?: number;
  needsSignIn: boolean;
}

export const initialLockFlowState: LockFlowState = {
  flow: { status: "no-hold" },
  attemptSeq: 0,
  quote: { busy: false, attemptSeq: 0 },
  needsSignIn: false,
};

export type LockFlowEvent =
  | { type: "hold-requested"; mode: "explicit" | "resume"; hasSession: boolean; renewExpired?: boolean }
  | { type: "hold-stage-changed"; attempt: number; stage: "signing-in" | "holding" }
  | { type: "hold-acquired"; attempt: number; bookingId: string; holdExpiresAt: number }
  | { type: "hold-acquire-expired"; attempt: number }
  | {
      type: "hold-acquire-failed";
      attempt: number;
      failure:
        | { kind: "unauthorized" }
        | { kind: "silent" }
        | { kind: "message"; message: string; sameDaySlots?: number[] };
    }
  | { type: "cancel-hold-requested" }
  | { type: "cancel-hold-succeeded"; attempt: number }
  | {
      type: "cancel-hold-failed";
      attempt: number;
      failure:
        | { kind: "unauthorized" }
        | { kind: "hold-expired"; message: string }
        | { kind: "message"; message: string };
    }
  /** One-second countdown tick; also drives the confirming-slow switch. */
  | { type: "hold-tick"; nowSeconds: number; nowMs: number }
  | { type: "quote-refresh-requested"; amount: string; refresh: boolean; showBusy: boolean; failureMessage: string }
  | { type: "quote-loaded"; attempt: number; quotedAt: number }
  | { type: "quote-refresh-failed"; attempt: number; message: string }
  | { type: "local-deposit-restore-requested" }
  | { type: "local-deposit-poll-requested" }
  | { type: "local-deposit-status"; status: PaymentStatus; holdExpiresAt?: number | null }
  | { type: "local-deposit-poll-failed" }
  | { type: "local-deposit-hold-expired"; message: string }
  | { type: "booking-facts-requested" }
  | {
      type: "booking-facts-read";
      contractId?: string | null;
      deploySubmitted: boolean;
      escrowState: string | null;
      nowMs: number;
    }
  | {
      type: "booking-polled";
      escrowState: string | null;
      holdReleasedReason: string | null;
      contractId?: string | null;
    }
  | { type: "lock-requested" }
  | { type: "deploy-build-succeeded"; attempt: number; contractId: string; unsignedXdr?: string }
  | { type: "deploy-build-failed"; attempt: number; failure: FlowFailure; nowMs: number }
  | { type: "escrow-confirmed"; nowMs: number }
  | { type: "escrow-confirmation-cancelled" }
  | { type: "deploy-sign-succeeded"; attempt: number; signedXdr: string }
  | { type: "deploy-sign-dismissed"; attempt: number }
  | { type: "deploy-submit-succeeded"; attempt: number; nowMs: number }
  | { type: "deploy-submit-failed"; attempt: number; failure: FlowFailure }
  | { type: "deploy-retry-requested" }
  | { type: "signature-retry-requested" }
  | { type: "fund-build-succeeded"; attempt: number; unsignedXdr: string }
  | { type: "fund-build-failed"; attempt: number; failure: FlowFailure; nowMs: number }
  | { type: "fund-signing-started"; attempt: number }
  | { type: "fund-sign-succeeded"; attempt: number; signedXdr: string }
  | { type: "fund-sign-dismissed"; attempt: number }
  | { type: "fund-submit-succeeded"; attempt: number; nowMs: number }
  | { type: "fund-submit-failed"; attempt: number; failure: FlowFailure; nowMs: number }
  /** Issue #269: seed the machine from the server's resume descriptor
   * (mapped by `lib/resumeFlow.ts`) on /bookings/:bookingId/resume, or when
   * the /book page redirects there. Only resting states are (re)seeded --
   * a flow this tab is actively signing/submitting is never overwritten. */
  | {
      type: "resume-seeded";
      bookingId: string;
      holdExpiresAt: number;
      contractId?: string | null;
      phase: "idle" | "deployed" | "reconciling" | "locked" | "confirming-escrow";
      deploySubmitted: boolean;
      pendingEnvelope?: { xdr: string; kind: "deploy" | "fund" };
      notice?: string;
      /** Expired / declined / terminal: no hold to resume. */
      holdEnded?: boolean;
      nowMs: number;
    }
  | { type: "hold-error-cleared" }
  | { type: "session-expired" }
  | { type: "flow-fatal"; message: string };

export type ClearHoldReason = "expired-idle" | "shop-closed" | "cancelled" | "cancel-expired" | "fatal";

export type LockFlowCommand =
  | { type: "acquire-hold"; attempt: number; mode: "explicit" | "resume"; renewExpired?: boolean }
  | { type: "cancel-hold"; attempt: number; bookingId: string }
  | { type: "build-deploy"; attempt: number; bookingId: string; rebuild: boolean; anchorQuoteId?: number }
  | { type: "sign-deploy"; attempt: number; unsignedXdr: string }
  | { type: "submit-deploy"; attempt: number; bookingId: string; signedXdr: string }
  | { type: "build-fund"; attempt: number; bookingId: string; deploySubmittedAtMs: number }
  | { type: "sign-fund"; attempt: number; unsignedXdr: string }
  | { type: "submit-fund"; attempt: number; bookingId: string; signedXdr: string }
  | { type: "fetch-quote"; attempt: number; amount: string; refresh: boolean; failureMessage: string }
  | { type: "fetch-local-deposit"; bookingId: string; purpose: "restore" | "poll" }
  | { type: "fetch-booking-facts"; bookingId: string }
  | { type: "refresh-booking-facts"; bookingId: string }
  | { type: "refetch-booking" }
  | { type: "clear-hold"; reason: ClearHoldReason }
  | { type: "sync-hold-expiry"; holdExpiresAt: number }
  | { type: "sign-out" }
  | { type: "resume-retry-allowed" };

export interface LockFlowTransition {
  state: LockFlowState;
  commands: LockFlowCommand[];
}

export const RECONCILE_SLOW_AFTER_MS = 3 * 60 * 1000;
export const SHOP_CLOSED_MESSAGE = "The shop closed this date. No deposit was taken.";
const CONNECTION_DROPPED = "Connection dropped. Your deposit is untouched.";

export function formatHoldCountdown(secondsLeft: number | undefined): string {
  if (secondsLeft === undefined) return "—";
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function dismissedNotice(state: LockFlowState): string {
  return `That didn't go through. The slot is still yours for ${formatHoldCountdown(state.holdSecondsLeft)}.`;
}

function transition(
  state: LockFlowState,
  flow: LockFlowVariant,
  commands: LockFlowCommand[] = [],
  patch: Partial<LockFlowState> = {},
): LockFlowTransition {
  return { state: { ...state, ...patch, flow }, commands };
}

function unchanged(state: LockFlowState): LockFlowTransition {
  return { state, commands: [] };
}

/** The resting state a failed step falls back to, per the old
 * `handleFlowError`: intake/deploy-in-flight bounce to idle with a notice,
 * a landed deposit goes to confirming, an expired hold is fatal, and
 * everything else keeps its fatal message on the resumable step. */
function flowFailure(
  state: LockFlowState,
  hold: HoldRef,
  resume: { contractId?: string; deploySubmittedAtMs?: number; pendingFundXdr?: string },
  failure: FlowFailure,
  nowMs: number,
): LockFlowTransition {
  switch (failure.kind) {
    case "unauthorized": {
      const flow: LockFlowVariant = resume.deploySubmittedAtMs
        ? {
            status: "deploy-submitted",
            ...hold,
            contractId: resume.contractId ?? "",
            deploySubmittedAtMs: resume.deploySubmittedAtMs,
            pendingFundXdr: resume.pendingFundXdr,
          }
        : { status: "ready-to-lock", ...hold, contractId: resume.contractId };
      return transition(state, flow, [{ type: "sign-out" }], { needsSignIn: true });
    }
    case "intake-incomplete":
      return transition(
        state,
        {
          status: "ready-to-lock",
          ...hold,
          contractId: resume.contractId,
          deploySubmittedAtMs: resume.deploySubmittedAtMs,
          notice: failure.message,
        },
        [{ type: "refetch-booking" }],
      );
    case "deploy-in-flight":
      return transition(state, {
        status: "ready-to-lock",
        ...hold,
        contractId: resume.contractId,
        deploySubmittedAtMs: resume.deploySubmittedAtMs,
        notice: failure.message,
      });
    case "deposit-landed":
      return transition(state, {
        status: "confirming",
        ...hold,
        contractId: resume.contractId,
        deploySubmittedAtMs: resume.deploySubmittedAtMs,
        sinceMs: nowMs,
        slow: false,
      });
    case "hold-expired":
    case "slot-in-past":
      return transition(
        state,
        { status: "fatal-failure", message: failure.message },
        [{ type: "clear-hold", reason: "fatal" }],
        { holdSecondsLeft: undefined },
      );
    case "assertion-cancelled":
      // Only the fund build raises this; the deploy is already submitted.
      return transition(state, {
        status: "deploy-submitted",
        ...hold,
        contractId: resume.contractId ?? "",
        deploySubmittedAtMs: resume.deploySubmittedAtMs ?? nowMs,
        notice: `You didn't sign. Nothing changed -- the slot is still yours for ${formatHoldCountdown(state.holdSecondsLeft)}.`,
      });
    case "escrow-unavailable":
    case "fatal": {
      const notices: Notices = {
        fatalError: failure.message,
        escrowUnavailable: failure.kind === "escrow-unavailable" ? true : undefined,
      };
      const flow: LockFlowVariant = resume.deploySubmittedAtMs
        ? {
            status: "deploy-submitted",
            ...hold,
            contractId: resume.contractId ?? "",
            deploySubmittedAtMs: resume.deploySubmittedAtMs,
            pendingFundXdr: resume.pendingFundXdr,
            ...notices,
          }
        : { status: "ready-to-lock", ...hold, contractId: resume.contractId, ...notices };
      return transition(state, flow);
    }
  }
}

function startFundBuild(
  state: LockFlowState,
  hold: HoldRef,
  contractId: string,
  deploySubmittedAtMs: number,
  extraCommands: LockFlowCommand[] = [],
): LockFlowTransition {
  const attempt = state.attemptSeq + 1;
  return transition(
    state,
    { status: "fund-building", ...hold, attempt, contractId, deploySubmittedAtMs },
    [...extraCommands, { type: "build-fund", attempt, bookingId: hold.bookingId, deploySubmittedAtMs }],
    { attemptSeq: attempt },
  );
}

export function reduceLockFlow(state: LockFlowState, event: LockFlowEvent): LockFlowTransition {
  const flow = state.flow;
  switch (event.type) {
    case "hold-requested": {
      if (flow.status !== "no-hold" && flow.status !== "fatal-failure") return unchanged(state);
      const attempt = state.attemptSeq + 1;
      return transition(
        state,
        {
          status: "holding",
          attempt,
          mode: event.mode,
          stage: event.hasSession ? "holding" : "signing-in",
          renewExpired: event.renewExpired,
        },
        [{ type: "acquire-hold", attempt, mode: event.mode, renewExpired: event.renewExpired }],
        { attemptSeq: attempt, needsSignIn: false, holdSecondsLeft: undefined },
      );
    }
    case "hold-stage-changed":
      if (flow.status !== "holding" || flow.attempt !== event.attempt) return unchanged(state);
      return transition(state, { ...flow, stage: event.stage });
    case "hold-acquired":
      if (flow.status !== "holding" || flow.attempt !== event.attempt) return unchanged(state);
      return transition(state, {
        status: "awaiting-payment",
        bookingId: event.bookingId,
        holdExpiresAt: event.holdExpiresAt,
        paymentStatus: "none",
      });
    case "hold-acquire-expired":
      if (flow.status !== "holding" || flow.attempt !== event.attempt) return unchanged(state);
      return transition(state, { status: "no-hold", holdEnded: true }, [{ type: "clear-hold", reason: "expired-idle" }]);
    case "hold-acquire-failed": {
      if (flow.status !== "holding" || flow.attempt !== event.attempt) return unchanged(state);
      const resumeCommands: LockFlowCommand[] =
        flow.mode === "resume" ? [{ type: "resume-retry-allowed" }] : [];
      if (event.failure.kind === "unauthorized") {
        return transition(state, { status: "no-hold" }, [...resumeCommands, { type: "sign-out" }], {
          needsSignIn: true,
        });
      }
      if (event.failure.kind === "silent") {
        return transition(state, { status: "no-hold" }, resumeCommands);
      }
      return transition(state, {
        status: "no-hold",
        holdError: { message: event.failure.message, sameDaySlots: event.failure.sameDaySlots },
      });
    }
    case "cancel-hold-requested": {
      if (flow.status !== "awaiting-payment") return unchanged(state);
      const attempt = state.attemptSeq + 1;
      return transition(
        state,
        {
          status: "cancelling-hold",
          bookingId: flow.bookingId,
          holdExpiresAt: flow.holdExpiresAt,
          attempt,
          paymentStatus: flow.paymentStatus,
        },
        [{ type: "cancel-hold", attempt, bookingId: flow.bookingId }],
        { attemptSeq: attempt },
      );
    }
    case "cancel-hold-succeeded":
      if (flow.status !== "cancelling-hold" || flow.attempt !== event.attempt) return unchanged(state);
      return transition(
        state,
        { status: "no-hold", holdCancelled: true },
        [{ type: "clear-hold", reason: "cancelled" }],
        { holdSecondsLeft: undefined },
      );
    case "cancel-hold-failed": {
      if (flow.status !== "cancelling-hold" || flow.attempt !== event.attempt) return unchanged(state);
      const hold: HoldRef = { bookingId: flow.bookingId, holdExpiresAt: flow.holdExpiresAt };
      if (event.failure.kind === "unauthorized") {
        return transition(
          state,
          { status: "awaiting-payment", ...hold, paymentStatus: flow.paymentStatus === "received" ? "waiting" : flow.paymentStatus },
          [{ type: "sign-out" }],
          { needsSignIn: true },
        );
      }
      if (event.failure.kind === "hold-expired") {
        return transition(
          state,
          { status: "no-hold", holdEnded: true, holdError: { message: event.failure.message } },
          [{ type: "clear-hold", reason: "cancel-expired" }],
          { holdSecondsLeft: undefined },
        );
      }
      return transition(state, {
        status: "awaiting-payment",
        ...hold,
        paymentStatus: flow.paymentStatus === "received" ? "waiting" : flow.paymentStatus,
        holdError: { message: event.failure.message },
      });
    }
    case "hold-tick": {
      if (!("holdExpiresAt" in flow)) return unchanged(state);
      const holdSecondsLeft = Math.max(0, flow.holdExpiresAt - event.nowSeconds);
      // Idle expiry: the hold is cleared and re-holding is offered. A flow
      // already in progress (or an escrow already built) is not interrupted
      // -- submitting after expiry is permitted, as before.
      if (
        (flow.status === "awaiting-payment" || flow.status === "ready-to-lock") &&
        !flow.contractId &&
        flow.holdExpiresAt < event.nowSeconds
      ) {
        return transition(
          state,
          { status: "no-hold", holdEnded: true },
          [{ type: "clear-hold", reason: "expired-idle" }],
          { holdSecondsLeft: undefined },
        );
      }
      if (flow.status === "confirming") {
        const slow = event.nowMs - flow.sinceMs >= RECONCILE_SLOW_AFTER_MS;
        if (slow === flow.slow && holdSecondsLeft === state.holdSecondsLeft) return unchanged(state);
        return transition(state, { ...flow, slow }, [], { holdSecondsLeft });
      }
      if (holdSecondsLeft === state.holdSecondsLeft) return unchanged(state);
      return transition(state, flow, [], { holdSecondsLeft });
    }
    case "quote-refresh-requested": {
      const attempt = state.quote.attemptSeq + 1;
      return {
        state: {
          ...state,
          quote: { ...state.quote, busy: event.showBusy, attemptSeq: attempt, pendingAttempt: attempt },
        },
        commands: [
          {
            type: "fetch-quote",
            attempt,
            amount: event.amount,
            refresh: event.refresh,
            failureMessage: event.failureMessage,
          },
        ],
      };
    }
    case "quote-loaded":
      if (state.quote.pendingAttempt !== event.attempt) return unchanged(state);
      return {
        state: {
          ...state,
          quote: { ...state.quote, busy: false, error: undefined, quotedAt: event.quotedAt, pendingAttempt: undefined },
        },
        commands: [],
      };
    case "quote-refresh-failed":
      if (state.quote.pendingAttempt !== event.attempt) return unchanged(state);
      return {
        state: {
          ...state,
          quote: { ...state.quote, busy: false, error: event.message, pendingAttempt: undefined },
        },
        commands: [],
      };
    case "local-deposit-restore-requested":
      if (!("bookingId" in flow) || flow.status === "confirmed") return unchanged(state);
      return { state, commands: [{ type: "fetch-local-deposit", bookingId: flow.bookingId, purpose: "restore" }] };
    case "local-deposit-poll-requested":
      if (
        flow.status !== "awaiting-payment" ||
        (flow.paymentStatus !== "waiting" && flow.paymentStatus !== "paying" && flow.paymentStatus !== "needs_trustline")
      ) {
        return unchanged(state);
      }
      return { state, commands: [{ type: "fetch-local-deposit", bookingId: flow.bookingId, purpose: "poll" }] };
    case "local-deposit-status": {
      if (!("holdExpiresAt" in flow)) return unchanged(state);
      const holdExpiresAt = event.holdExpiresAt ?? flow.holdExpiresAt;
      const commands: LockFlowCommand[] =
        holdExpiresAt !== flow.holdExpiresAt ? [{ type: "sync-hold-expiry", holdExpiresAt }] : [];
      const hold: HoldRef = { bookingId: flow.bookingId, holdExpiresAt };
      if (flow.status === "awaiting-payment") {
        if (event.status === "received") {
          return transition(
            state,
            {
              status: "ready-to-lock",
              ...hold,
              contractId: flow.contractId,
              notice: flow.notice,
              fatalError: flow.fatalError,
              escrowUnavailable: flow.escrowUnavailable,
            },
            commands,
          );
        }
        return transition(state, { ...flow, ...hold, paymentStatus: event.status }, commands);
      }
      if (flow.status === "ready-to-lock" && event.status !== "received") {
        return transition(
          state,
          {
            status: "awaiting-payment",
            ...hold,
            paymentStatus: event.status,
            contractId: flow.contractId,
            notice: flow.notice,
            fatalError: flow.fatalError,
            escrowUnavailable: flow.escrowUnavailable,
          },
          commands,
        );
      }
      if (holdExpiresAt === flow.holdExpiresAt) return unchanged(state);
      return transition(state, { ...flow, holdExpiresAt }, commands);
    }
    case "local-deposit-poll-failed":
      // The last known status stays on screen.
      return unchanged(state);
    case "local-deposit-hold-expired":
      if (!("bookingId" in flow) || flow.status === "confirmed") return unchanged(state);
      return transition(
        state,
        { status: "no-hold", holdError: { message: event.message } },
        [{ type: "clear-hold", reason: "fatal" }],
        { holdSecondsLeft: undefined },
      );
    case "booking-facts-requested":
      if (flow.status !== "awaiting-payment" && flow.status !== "ready-to-lock") return unchanged(state);
      return { state, commands: [{ type: "fetch-booking-facts", bookingId: flow.bookingId }] };
    case "booking-facts-read": {
      if (flow.status !== "awaiting-payment" && flow.status !== "ready-to-lock") return unchanged(state);
      if (!event.deploySubmitted || event.escrowState !== null || !event.contractId) return unchanged(state);
      // Never overwrite a flow this tab already started: an existing
      // contract id means this tab (or an earlier read) already seeded it.
      if (flow.contractId) return unchanged(state);
      return transition(state, {
        status: "deploy-submitted",
        bookingId: flow.bookingId,
        holdExpiresAt: flow.holdExpiresAt,
        contractId: event.contractId,
        deploySubmittedAtMs: event.nowMs,
        notice: flow.notice,
        fatalError: flow.fatalError,
        escrowUnavailable: flow.escrowUnavailable,
      });
    }
    case "booking-polled": {
      if (event.holdReleasedReason === "shop-closed-date") {
        if (flow.status === "confirmed") {
          return { state, commands: [{ type: "clear-hold", reason: "shop-closed" }] };
        }
        if (!("bookingId" in flow)) return unchanged(state);
        return transition(
          state,
          { status: "no-hold", holdError: { message: SHOP_CLOSED_MESSAGE } },
          [{ type: "clear-hold", reason: "shop-closed" }],
          { holdSecondsLeft: undefined },
        );
      }
      if (event.escrowState !== "locked" || !("bookingId" in flow) || flow.status === "confirmed") {
        return unchanged(state);
      }
      // The deposit landing on chain wins over whatever this page believed
      // -- including a funding failure it is still showing.
      return transition(
        state,
        {
          status: "confirmed",
          bookingId: flow.bookingId,
          contractId: event.contractId ?? ("contractId" in flow ? flow.contractId : undefined),
        },
        [],
        { holdSecondsLeft: undefined },
      );
    }
    case "lock-requested": {
      if (flow.status === "ready-to-lock") {
        if (flow.deploySubmittedAtMs && flow.contractId) {
          return startFundBuild(
            state,
            { bookingId: flow.bookingId, holdExpiresAt: flow.holdExpiresAt },
            flow.contractId,
            flow.deploySubmittedAtMs,
          );
        }
        const attempt = state.attemptSeq + 1;
        return transition(
          state,
          {
            status: "deploy-building",
            bookingId: flow.bookingId,
            holdExpiresAt: flow.holdExpiresAt,
            attempt,
            rebuild: false,
            contractId: flow.contractId,
          },
          [
            {
              type: "build-deploy",
              attempt,
              bookingId: flow.bookingId,
              rebuild: false,
              anchorQuoteId: state.quote.quotedAt,
            },
          ],
          { attemptSeq: attempt },
        );
      }
      if (flow.status === "deploy-submitted") {
        return startFundBuild(
          state,
          { bookingId: flow.bookingId, holdExpiresAt: flow.holdExpiresAt },
          flow.contractId,
          flow.deploySubmittedAtMs,
        );
      }
      // In flight, awaiting confirmation, no hold, not yet paid: a second
      // tap never starts a second, concurrent flow.
      return unchanged(state);
    }
    case "deploy-build-succeeded":
      if (flow.status !== "deploy-building" || flow.attempt !== event.attempt) return unchanged(state);
      return transition(state, {
        status: "deploy-built",
        bookingId: flow.bookingId,
        holdExpiresAt: flow.holdExpiresAt,
        contractId: event.contractId,
        unsignedXdr: event.unsignedXdr,
      });
    case "deploy-build-failed":
      if (flow.status !== "deploy-building" || flow.attempt !== event.attempt) return unchanged(state);
      return flowFailure(
        state,
        { bookingId: flow.bookingId, holdExpiresAt: flow.holdExpiresAt },
        { contractId: flow.contractId },
        event.failure,
        event.nowMs,
      );
    case "escrow-confirmed": {
      if (flow.status !== "deploy-built") return unchanged(state);
      const hold: HoldRef = { bookingId: flow.bookingId, holdExpiresAt: flow.holdExpiresAt };
      if (!flow.unsignedXdr) {
        // Deploy already submitted in an earlier session: "now" starts the
        // fund-retry window, as before.
        return startFundBuild(state, hold, flow.contractId, event.nowMs);
      }
      const attempt = state.attemptSeq + 1;
      return transition(
        state,
        { status: "deploy-signing", ...hold, attempt, contractId: flow.contractId, unsignedXdr: flow.unsignedXdr },
        [{ type: "sign-deploy", attempt, unsignedXdr: flow.unsignedXdr }],
        { attemptSeq: attempt },
      );
    }
    case "escrow-confirmation-cancelled":
      if (flow.status !== "deploy-built") return unchanged(state);
      return transition(state, {
        status: "ready-to-lock",
        bookingId: flow.bookingId,
        holdExpiresAt: flow.holdExpiresAt,
        contractId: flow.contractId,
        notice: "Nothing was signed. The same escrow is kept for this slot.",
      });
    case "deploy-sign-succeeded": {
      if (flow.status !== "deploy-signing" || flow.attempt !== event.attempt) return unchanged(state);
      const attempt = state.attemptSeq + 1;
      return transition(
        state,
        {
          status: "deploy-submitting",
          bookingId: flow.bookingId,
          holdExpiresAt: flow.holdExpiresAt,
          attempt,
          contractId: flow.contractId,
          unsignedXdr: flow.unsignedXdr,
          viaRetry: flow.viaRetry ?? false,
        },
        [{ type: "submit-deploy", attempt, bookingId: flow.bookingId, signedXdr: event.signedXdr }],
        { attemptSeq: attempt },
      );
    }
    case "deploy-sign-dismissed":
      if (flow.status !== "deploy-signing" || flow.attempt !== event.attempt) return unchanged(state);
      return transition(state, {
        status: "ready-to-lock",
        bookingId: flow.bookingId,
        holdExpiresAt: flow.holdExpiresAt,
        contractId: flow.contractId,
        notice: dismissedNotice(state),
      });
    case "deploy-submit-succeeded": {
      if (flow.status !== "deploy-submitting" || flow.attempt !== event.attempt) return unchanged(state);
      const extra: LockFlowCommand[] = flow.viaRetry
        ? [{ type: "refresh-booking-facts", bookingId: flow.bookingId }]
        : [];
      return startFundBuild(
        state,
        { bookingId: flow.bookingId, holdExpiresAt: flow.holdExpiresAt },
        flow.contractId,
        event.nowMs,
        extra,
      );
    }
    case "deploy-submit-failed": {
      if (flow.status !== "deploy-submitting" || flow.attempt !== event.attempt) return unchanged(state);
      if (event.failure.kind === "unauthorized") {
        return transition(
          state,
          {
            status: "ready-to-lock",
            bookingId: flow.bookingId,
            holdExpiresAt: flow.holdExpiresAt,
            contractId: flow.contractId,
          },
          [{ type: "sign-out" }],
          { needsSignIn: true },
        );
      }
      // A failed deploy submit is recoverable via a rebuild. The message
      // is the txPipeline failure copy the executor classified (issue
      // #270), on the signature-retry path too.
      const message = "message" in event.failure ? event.failure.message : CONNECTION_DROPPED;
      return transition(state, {
        status: "recoverable-failure",
        step: "deploy-submit",
        bookingId: flow.bookingId,
        holdExpiresAt: flow.holdExpiresAt,
        contractId: flow.contractId,
        message,
        escrowUnavailable: event.failure.kind === "escrow-unavailable" ? true : undefined,
      });
    }
    case "deploy-retry-requested": {
      if (flow.status !== "recoverable-failure") return unchanged(state);
      const attempt = state.attemptSeq + 1;
      return transition(
        state,
        {
          status: "deploy-building",
          bookingId: flow.bookingId,
          holdExpiresAt: flow.holdExpiresAt,
          attempt,
          rebuild: true,
        },
        [
          {
            type: "build-deploy",
            attempt,
            bookingId: flow.bookingId,
            rebuild: true,
            anchorQuoteId: state.quote.quotedAt,
          },
        ],
        { attemptSeq: attempt },
      );
    }
    case "signature-retry-requested": {
      // Re-issue only the pending signature request, never the whole
      // sequence. The new attempt id makes the previous prompt's late
      // response stale.
      if (flow.status === "deploy-signing") {
        const attempt = state.attemptSeq + 1;
        return transition(
          state,
          { ...flow, attempt, viaRetry: true },
          [{ type: "sign-deploy", attempt, unsignedXdr: flow.unsignedXdr }],
          { attemptSeq: attempt },
        );
      }
      if (flow.status === "fund-signing") {
        const attempt = state.attemptSeq + 1;
        return transition(
          state,
          { ...flow, attempt },
          [{ type: "sign-fund", attempt, unsignedXdr: flow.unsignedXdr }],
          { attemptSeq: attempt },
        );
      }
      if (flow.status === "deploy-submitted" && flow.pendingFundXdr) {
        const attempt = state.attemptSeq + 1;
        return transition(
          state,
          {
            status: "fund-signing",
            bookingId: flow.bookingId,
            holdExpiresAt: flow.holdExpiresAt,
            attempt,
            contractId: flow.contractId,
            deploySubmittedAtMs: flow.deploySubmittedAtMs,
            unsignedXdr: flow.pendingFundXdr,
          },
          [{ type: "sign-fund", attempt, unsignedXdr: flow.pendingFundXdr }],
          { attemptSeq: attempt },
        );
      }
      return unchanged(state);
    }
    case "fund-build-succeeded": {
      if (flow.status !== "fund-building" || flow.attempt !== event.attempt) return unchanged(state);
      const attempt = state.attemptSeq + 1;
      return transition(
        state,
        {
          status: "fund-built",
          bookingId: flow.bookingId,
          holdExpiresAt: flow.holdExpiresAt,
          attempt,
          contractId: flow.contractId,
          deploySubmittedAtMs: flow.deploySubmittedAtMs,
          unsignedXdr: event.unsignedXdr,
        },
        [{ type: "sign-fund", attempt, unsignedXdr: event.unsignedXdr }],
        { attemptSeq: attempt },
      );
    }
    case "fund-build-failed":
      if (flow.status !== "fund-building" || flow.attempt !== event.attempt) return unchanged(state);
      return flowFailure(
        state,
        { bookingId: flow.bookingId, holdExpiresAt: flow.holdExpiresAt },
        { contractId: flow.contractId, deploySubmittedAtMs: flow.deploySubmittedAtMs },
        event.failure,
        event.nowMs,
      );
    case "fund-signing-started":
      if (flow.status !== "fund-built" || flow.attempt !== event.attempt) return unchanged(state);
      return transition(state, { ...flow, status: "fund-signing" });
    case "fund-sign-succeeded": {
      if (flow.status !== "fund-signing" || flow.attempt !== event.attempt) return unchanged(state);
      const attempt = state.attemptSeq + 1;
      return transition(
        state,
        {
          status: "fund-submitting",
          bookingId: flow.bookingId,
          holdExpiresAt: flow.holdExpiresAt,
          attempt,
          contractId: flow.contractId,
          deploySubmittedAtMs: flow.deploySubmittedAtMs,
          unsignedXdr: flow.unsignedXdr,
        },
        [{ type: "submit-fund", attempt, bookingId: flow.bookingId, signedXdr: event.signedXdr }],
        { attemptSeq: attempt },
      );
    }
    case "fund-sign-dismissed":
      if (flow.status !== "fund-signing" || flow.attempt !== event.attempt) return unchanged(state);
      return transition(state, {
        status: "deploy-submitted",
        bookingId: flow.bookingId,
        holdExpiresAt: flow.holdExpiresAt,
        contractId: flow.contractId,
        deploySubmittedAtMs: flow.deploySubmittedAtMs,
        // Upstream txPipeline fund prompt-cancelled copy (issue #270).
        notice: `You didn't sign. Nothing changed -- the slot is still yours for ${formatHoldCountdown(state.holdSecondsLeft)}.`,
      });
    case "fund-submit-succeeded":
      if (flow.status !== "fund-submitting" || flow.attempt !== event.attempt) return unchanged(state);
      return transition(state, {
        status: "confirming",
        bookingId: flow.bookingId,
        holdExpiresAt: flow.holdExpiresAt,
        contractId: flow.contractId,
        deploySubmittedAtMs: flow.deploySubmittedAtMs,
        sinceMs: event.nowMs,
        slow: false,
      });
    case "fund-submit-failed":
      if (flow.status !== "fund-submitting" || flow.attempt !== event.attempt) return unchanged(state);
      return flowFailure(
        state,
        { bookingId: flow.bookingId, holdExpiresAt: flow.holdExpiresAt },
        {
          contractId: flow.contractId,
          deploySubmittedAtMs: flow.deploySubmittedAtMs,
          pendingFundXdr: flow.unsignedXdr,
        },
        event.failure,
        event.nowMs,
      );
    case "resume-seeded": {
      const resting =
        flow.status === "no-hold" ||
        flow.status === "fatal-failure" ||
        ((flow.status === "awaiting-payment" ||
          flow.status === "ready-to-lock" ||
          flow.status === "deploy-submitted") &&
          flow.bookingId === event.bookingId);
      if (!resting) return unchanged(state);
      const hold: HoldRef = { bookingId: event.bookingId, holdExpiresAt: event.holdExpiresAt };
      const contractId = event.contractId ?? undefined;
      const holdSecondsLeft = Math.max(0, event.holdExpiresAt - Math.floor(event.nowMs / 1000));
      const seeded = (next: LockFlowVariant, patch: Partial<LockFlowState> = {}) =>
        transition(state, next, [], { needsSignIn: false, holdSecondsLeft, ...patch });
      if (event.holdEnded) {
        return seeded(
          { status: "no-hold", holdError: event.notice ? { message: event.notice } : undefined },
          { holdSecondsLeft: undefined },
        );
      }
      switch (event.phase) {
        case "locked":
          return seeded(
            { status: "confirmed", bookingId: event.bookingId, contractId },
            { holdSecondsLeft: undefined },
          );
        case "reconciling":
          return seeded({
            status: "confirming",
            ...hold,
            contractId,
            deploySubmittedAtMs: event.deploySubmitted ? event.nowMs : undefined,
            sinceMs: event.nowMs,
            slow: false,
            notice: event.notice,
          });
        case "deployed":
          // Deploy already submitted: funding is the step left, never a
          // second deploy. Without a contract id there is nothing to fund
          // yet, so fall back to ready-to-lock (the lock call rebuilds).
          return contractId
            ? seeded({
                status: "deploy-submitted",
                ...hold,
                contractId,
                deploySubmittedAtMs: event.nowMs,
                notice: event.notice,
              })
            : seeded({ status: "ready-to-lock", ...hold, notice: event.notice });
        case "confirming-escrow": {
          if (event.pendingEnvelope?.kind === "fund" && contractId) {
            return seeded({
              status: "deploy-submitted",
              ...hold,
              contractId,
              deploySubmittedAtMs: event.nowMs,
              pendingFundXdr: event.pendingEnvelope.xdr,
              notice: event.notice,
            });
          }
          if (event.pendingEnvelope && contractId) {
            return seeded({
              status: "deploy-built",
              ...hold,
              contractId,
              unsignedXdr: event.pendingEnvelope.xdr,
            });
          }
          // Envelope expired (or none stored): ready-to-lock so the next
          // lock tap builds a fresh deploy, with the resume notice saying
          // why signing again is needed. A non-received local deposit
          // restore moves this back to awaiting-payment, keeping both.
          return contractId
            ? seeded({ status: "ready-to-lock", ...hold, contractId, notice: event.notice })
            : seeded({
                status: "awaiting-payment",
                ...hold,
                paymentStatus: "none",
                notice: event.notice,
              });
        }
        case "idle":
          return seeded({
            status: "awaiting-payment",
            ...hold,
            paymentStatus: "none",
            contractId,
            notice: event.notice,
          });
      }
    }
    case "hold-error-cleared":
      if ((flow.status === "no-hold" || flow.status === "awaiting-payment") && flow.holdError) {
        return transition(state, { ...flow, holdError: undefined });
      }
      return unchanged(state);
    case "session-expired":
      if (state.needsSignIn && flow.status === "no-hold") return unchanged(state);
      return { state: { ...state, needsSignIn: true }, commands: [{ type: "sign-out" }] };
    case "flow-fatal": {
      if (flow.status === "recoverable-failure") {
        return transition(state, { ...flow, message: event.message });
      }
      if (
        flow.status === "awaiting-payment" ||
        flow.status === "ready-to-lock" ||
        flow.status === "deploy-submitted"
      ) {
        return transition(state, { ...flow, fatalError: event.message });
      }
      return unchanged(state);
    }
  }
}

/** The human-readable display phase the page has always rendered from. */
export type DisplayPhase =
  | "idle"
  | "building-deploy"
  | "confirming-escrow"
  | "awaiting-deploy-signature"
  | "submitting-deploy"
  | "deploy-failed"
  | "deployed"
  | "building-fund"
  | "awaiting-fund-signature"
  | "submitting-fund"
  | "reconciling"
  | "reconciling-slow"
  | "locked";

export function displayPhase(state: LockFlowState): DisplayPhase {
  switch (state.flow.status) {
    case "deploy-building":
      return "building-deploy";
    case "deploy-built":
      return "confirming-escrow";
    case "deploy-signing":
      return "awaiting-deploy-signature";
    case "deploy-submitting":
      return "submitting-deploy";
    case "recoverable-failure":
      return "deploy-failed";
    case "deploy-submitted":
      return "deployed";
    case "fund-building":
    case "fund-built":
      return "building-fund";
    case "fund-signing":
      return "awaiting-fund-signature";
    case "fund-submitting":
      return "submitting-fund";
    case "confirming":
      return state.flow.slow ? "reconciling-slow" : "reconciling";
    case "confirmed":
      return "locked";
    default:
      return "idle";
  }
}

export function contractIdOf(state: LockFlowState): string | undefined {
  return "contractId" in state.flow ? state.flow.contractId : undefined;
}

export function bookingIdOf(state: LockFlowState): string | undefined {
  return "bookingId" in state.flow ? state.flow.bookingId : undefined;
}

export interface PendingSignature {
  xdr: string;
  kind: "deploy" | "fund";
}

export function pendingSignatureOf(state: LockFlowState): PendingSignature | undefined {
  const flow = state.flow;
  if (flow.status === "deploy-signing" || flow.status === "deploy-submitting") {
    return { xdr: flow.unsignedXdr, kind: "deploy" };
  }
  if (flow.status === "fund-built" || flow.status === "fund-signing" || flow.status === "fund-submitting") {
    return { xdr: flow.unsignedXdr, kind: "fund" };
  }
  if (flow.status === "deploy-submitted" && flow.pendingFundXdr) {
    return { xdr: flow.pendingFundXdr, kind: "fund" };
  }
  return undefined;
}

export function escrowConfirmationOf(
  state: LockFlowState,
): { contractId: string; unsignedXdr?: string } | undefined {
  return state.flow.status === "deploy-built"
    ? { contractId: state.flow.contractId, unsignedXdr: state.flow.unsignedXdr }
    : undefined;
}

export function flowNoticeOf(state: LockFlowState): string | undefined {
  return "notice" in state.flow ? state.flow.notice : undefined;
}

export function flowFatalErrorOf(state: LockFlowState): string | undefined {
  const flow = state.flow;
  if (flow.status === "recoverable-failure" || flow.status === "fatal-failure") return flow.message;
  return "fatalError" in flow ? flow.fatalError : undefined;
}

export function escrowUnavailableOf(state: LockFlowState): boolean {
  return "escrowUnavailable" in state.flow && state.flow.escrowUnavailable === true;
}

export function holdErrorOf(state: LockFlowState): HoldError | undefined {
  return state.flow.status === "no-hold" || state.flow.status === "awaiting-payment"
    ? state.flow.holdError
    : undefined;
}

export function escrowStateLabel(phase: DisplayPhase): string {
  switch (phase) {
    case "idle":
      return "Not locked yet";
    case "building-deploy":
      return "Creating your escrow…";
    case "confirming-escrow":
      return "Confirm your escrow";
    case "awaiting-deploy-signature":
      return "Waiting for your signature";
    case "submitting-deploy":
      return "Locking with Pactly…";
    case "deploy-failed":
      return "Your escrow could not be created";
    case "deployed":
      return "Escrow created";
    case "building-fund":
      return "Locking with Pactly…";
    case "awaiting-fund-signature":
      return "Waiting for your signature";
    case "submitting-fund":
      return "Locking with Pactly…";
    case "reconciling":
    case "reconciling-slow":
      return "Locking with Pactly…";
    case "locked":
      return "Locked";
  }
}

/** Issue #5: "an escrow was created" and "your deposit is not in it yet"
 * are two facts the client reads separately. */
export function escrowStateDetail(phase: DisplayPhase): string | undefined {
  return phase === "deployed" ? "Your deposit is not in it yet." : undefined;
}
