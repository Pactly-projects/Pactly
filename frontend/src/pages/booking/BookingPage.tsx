/**
 * `/book/:providerId?slot=<epochSeconds>` -- the booking screen, and
 * `/bookings/:bookingId/resume` (issue #269), which rebuilds the same
 * screen from the server's resume descriptor.
 *
 * The hold -> pay -> lock -> fund -> confirm sequence itself lives in the
 * pure state machine in `lib/lockFlow.ts`, executed by `useLockFlow`
 * (issue #268). This page's remaining responsibilities are:
 * - rendering the summary, payment, escrow and provider lanes from the
 *   machine state and dispatching user events into it;
 * - owning the values the machine does not decide with: the session, the
 *   hold payload, the local-deposit view, the displayed quote, booking
 *   facts, and the form inputs (email, intake draft, dispute note);
 * - resuming an existing hold on load, polling the booking view into the
 *   machine, and the chain-status refresh;
 * - intake-answer saving, rescheduling a locked booking, the wallet
 *   confirmation gate before a rebuild/retry, and the document title.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { usePrefersReducedMotion } from "../../lib/motionPreference";

import {
  getBooking,
  getLocalDeposit,
  queryKeys,
  reconcileBooking,
  rescheduleBooking,
  updateIntakeAnswers,
  useBooking,
  useHoldSlot,
  usePublicProviderProfile,
  useTryRate,
} from "../../api/hooks";
import { ApiError } from "../../api/client";
import type { BookingView, HoldSlotResponse, LocalDepositView } from "../../api/types";
import { DepositPill } from "../../components/DepositPill";
import { EscrowConfirmation } from "../../components/EscrowConfirmation";
import { EscrowLane } from "../../components/EscrowLane";
import { LocalCurrencyPanel } from "../../components/LocalCurrencyPanel";
import { LockButton } from "../../components/LockButton";
import { IntakeAnswersForm } from "../../components/IntakeAnswersForm";
import { lockBlockedReason as describeLockBlock } from "../../lib/intakeAnswers";
import { cancellationDeadlineForPolicy, resolvePolicy, scheduleRows } from "../../lib/cancellationPolicy";
import { ProviderHeader } from "../../components/ProviderHeader";
import { Seal } from "../../components/Seal";
import { TryAmount, useFormatTry } from "../../components/TryAmount";
import { WalletAddressConfirm } from "../../components/WalletAddressConfirm";
import {
  contractIdOf,
  displayPhase,
  escrowConfirmationOf,
  escrowStateDetail,
  escrowStateLabel,
  escrowUnavailableOf,
  flowFatalErrorOf,
  flowNoticeOf,
  formatHoldCountdown as formatCountdown,
  holdErrorOf,
  type ClearHoldReason,
} from "../../lib/lockFlow";
import { useAnnouncer } from "../../components/Announcer";
import { useI18n } from "../../i18n/I18nProvider";
import { formatFiatAmount } from "../../lib/money";
import { providerPhotoSrc } from "../../lib/providerPhotos";
import { formatSlotDay, formatSlotTime, formatSlotWithZone, groupSlotsByDay } from "../../lib/time";
import { signingAddressMismatch } from "../../lib/walletConfirmation";
import { displayedQuoteIsStale, formatQuoteExpiry, type DisplayedQuote } from "../../lib/quoteFreshness";
import { resumeInit, resumeUrl } from "../../lib/resumeFlow";
import { isAnchorCompletionMessage } from "../../lib/anchorPopup";
import { ANCHOR_HOME_DOMAIN } from "../../wallet/endpoints";
import { useSession } from "../../session/SessionProvider";
import { useLockFlow } from "./useLockFlow";

const SESSION_FORMAT_LABEL: Record<string, string> = {
  video: "Video call",
  in_person: "In person",
};

const RECONCILE_STALE_AFTER_SECONDS = 5 * 60;

function formatDeadline(epochSeconds: number): string {
  return `${formatSlotDay(epochSeconds)} · ${formatSlotTime(epochSeconds)}`;
}

function parseIntegerSlot(raw: string | null): number | undefined {
  if (!raw || !/^-?\d+$/.test(raw)) return undefined;
  const value = Number(raw);
  return Number.isSafeInteger(value) ? value : undefined;
}

export function BookingPage() {
  const { t } = useI18n();
  const { announce } = useAnnouncer();
  const stepHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const previousHoldRef = useRef(false);
  const previousPhaseRef = useRef<string>("idle");
  const { providerId: routeProviderId, bookingId: resumeBookingId } = useParams<{
    providerId: string;
    bookingId: string;
  }>();
  const [searchParams] = useSearchParams();
  // Issue #269: on the resume route the provider and slot come from the
  // fetched booking view, not the URL.
  const [resumeSlotStartsAt, setResumeSlotStartsAt] = useState<number | undefined>();
  const [resumeProviderId, setResumeProviderId] = useState<string | undefined>();
  const [resumeError, setResumeError] = useState<string | undefined>();
  const [resumeSettled, setResumeSettled] = useState(false);
  const providerId = routeProviderId ?? resumeProviderId;
  const slotStartsAt = parseIntegerSlot(searchParams.get("slot")) ?? resumeSlotStartsAt;
  // Issue #359: the member the client picked on the shop page, if any.
  const staffId = searchParams.get("staff") || undefined;
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: profile, isLoading: profileLoading, error: profileError } = usePublicProviderProfile(providerId);

  // Issue #271: the one session context (sign-in/out, expiry, cross-tab).
  const { session, setSession, signOut, signIn } = useSession();
  const [hold, setHold] = useState<HoldSlotResponse | undefined>();
  const [localDeposit, setLocalDeposit] = useState<LocalDepositView | undefined>();
  /** Optional contact email stored on the booking so the shop can open a
   * mailto draft after release — Pactly never sends mail itself. */
  const [clientEmail, setClientEmail] = useState("");
  const [disputeNote, setDisputeNote] = useState("");
  const disputeNoteLength = disputeNote.trim().length;
  const [chainRefreshBusy, setChainRefreshBusy] = useState(false);
  const [chainRefreshError, setChainRefreshError] = useState<string | undefined>();
  const [lockWalletConfirm, setLockWalletConfirm] = useState<
    | { kind: "flow"; address: string; rebuild: boolean }
    | { kind: "retry"; address: string }
    | undefined
  >();
  const [rescheduleBusy, setRescheduleBusy] = useState(false);
  const [rescheduleError, setRescheduleError] = useState<string | undefined>();
  const [rescheduleNotice, setRescheduleNotice] = useState<string | undefined>();
  // What `GET /bookings/:id` said when the hold came back (contract
  // history for the escrow lane); the machine seeds its own state from the
  // same read.
  const [bookingFacts, setBookingFacts] = useState<BookingView | undefined>();
  // The local-currency figure on screen comes from a SEP-38 quote; remember
  // when it was fetched so a tab left open cannot present a stale amount.
  const [depositQuote, setDepositQuote] = useState<DisplayedQuote | undefined>();

  const holdMutation = useHoldSlot();
  const formatTryAmount = useFormatTry();
  const { currency: anchorCurrency, isFallback: currencyUnavailable } = useTryRate();

  // Polled from the moment a hold exists, not only once the lock flow is
  // running: a shop can close this date while the client is still deciding.
  const booking = useBooking(hold?.bookingId, session, {
    enabled: Boolean(hold?.bookingId && session),
  });

  const resumeAttemptedRef = useRef(false);
  const clearLocalNoticeRef = useRef<(() => void) | undefined>(undefined);
  const flowFatalErrorRef = useRef<HTMLParagraphElement | null>(null);
  const quoteErrorRef = useRef<HTMLParagraphElement | null>(null);

  // The amount the quote prices is always the authoritative deposit amount.
  const quoteAmount = hold?.deposit.amount ?? profile?.deposit.amount;

  const {
    state: flowState,
    dispatch,
    localBusy,
    localNotice,
    clearLocalNotice,
    startLocalCurrency,
    handleSimulate,
    retryFailedDeposit,
    submitLocalDepositIdentityFields,
    openInteractivePopup,
  } = useLockFlow({
    providerId,
    slotStartsAt,
    staffId,
    session,
    localDeposit,
    connectionDroppedMessage: t("common.connectionDropped"),
    depositQuote,
    quoteAmount,
    clientEmail,
    holdMutation,
    signIn,
    signOut,
    onSessionChange: setSession,
    onResumeRedirect: (view) => {
      // Issue #269: a hold that comes back already past deploy belongs on
      // the resume route, which rebuilds from the server descriptor.
      if (
        !resumeBookingId &&
        (view.resume.step === "deploy-submitted" ||
          view.resume.step === "fund-built" ||
          view.resume.step === "confirming")
      ) {
        navigate(resumeUrl(view.id), { replace: true });
        return true;
      }
      return false;
    },
    onHoldChange: setHold,
    onLocalDepositChange: setLocalDeposit,
    onQuoteChange: setDepositQuote,
    onBookingFacts: setBookingFacts,
    onRefetchBooking: () => void booking.refetch(),
    onClearHold: (reason: ClearHoldReason) => {
      setHold(undefined);
      if (reason === "cancelled" || reason === "cancel-expired" || reason === "shop-closed") {
        setLocalDeposit(undefined);
        clearLocalNoticeRef.current?.();
      }
    },
    onSyncHoldExpiry: (holdExpiresAt) =>
      setHold((current) => (current ? { ...current, holdExpiresAt } : current)),
    onResumeRetryAllowed: () => {
      resumeAttemptedRef.current = false;
    },
  });
  clearLocalNoticeRef.current = clearLocalNotice;

  const flow = flowState.flow;
  const phase = displayPhase(flowState);
  const isLocked = phase === "locked";
  const holdSecondsLeft = flowState.holdSecondsLeft;
  const needsSignIn = flowState.needsSignIn;
  const holdError = holdErrorOf(flowState);
  const holdEndedWhileIdle = flow.status === "no-hold" && flow.holdEnded === true;
  const holdCancelled = flow.status === "no-hold" && flow.holdCancelled === true;
  const connecting = flow.status === "holding" && flow.stage === "signing-in";
  const cancellingHold = flow.status === "cancelling-hold";
  const flowNotice = flowNoticeOf(flowState);
  const flowFatalError = flowFatalErrorOf(flowState);
  const escrowUnavailable = escrowUnavailableOf(flowState);
  const escrowConfirmation = escrowConfirmationOf(flowState);
  const contractId = contractIdOf(flowState);
  const quoteBusy = flowState.quote.busy;
  const quoteError = flowState.quote.error;

  // Issue #254: when the SEP-24 deposit runs in the anchor's popup, listen
  // for its completion message. Only the anchor's own https origin is
  // trusted; any other origin is ignored. Status polling in useLockFlow
  // stays active as the fallback when no message arrives or the popup is
  // closed early.
  useEffect(() => {
    if (!hold || !session || localDeposit?.rail !== "sep24") return;
    const bookingId = hold.bookingId;
    const activeSession = session;
    function onMessage(event: MessageEvent) {
      if (!isAnchorCompletionMessage(event.origin, event.data, ANCHOR_HOME_DOMAIN)) return;
      void getLocalDeposit(bookingId, activeSession)
        .then((next) => {
          setLocalDeposit(next);
          void dispatch({
            type: "local-deposit-status",
            status: next.status,
            holdExpiresAt: next.holdExpiresAt,
          });
        })
        .catch(() => {
          /* the status poll in useLockFlow retries */
        });
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [hold, session, localDeposit?.rail, dispatch]);

  useEffect(() => {
    if (flowFatalError) flowFatalErrorRef.current?.focus();
  }, [flowFatalError]);
  useEffect(() => {
    if (quoteError) {
      quoteErrorRef.current?.focus();
      announce(quoteError, "assertive");
    }
  }, [quoteError, announce]);

  useEffect(() => {
    const hasHold = Boolean(hold);
    if (hasHold && !previousHoldRef.current) {
      announce("Slot held. Next step, pay the deposit by bank transfer.");
      stepHeadingRef.current?.focus();
    }
    previousHoldRef.current = hasHold;
  }, [hold, announce]);

  useEffect(() => {
    if (previousPhaseRef.current === phase) return;
    previousPhaseRef.current = phase;
    if (phase !== "idle") {
      announce(escrowStateLabel(phase));
    }
    if (phase === "confirming-escrow" || phase === "deployed" || phase === "locked") {
      stepHeadingRef.current?.focus();
    }
  }, [phase, announce]);

  useEffect(() => {
    if (flowNotice) announce(flowNotice);
  }, [flowNotice, announce]);
  useEffect(() => {
    if (flowFatalError) announce(flowFatalError, "assertive");
  }, [flowFatalError, announce]);
  useEffect(() => {
    if (localNotice) announce(localNotice);
  }, [localNotice, announce]);
  useEffect(() => {
    if (holdError) announce(holdError.message, "assertive");
  }, [holdError, announce]);
  useEffect(() => {
    if (holdEndedWhileIdle) announce("Your hold ended. Hold this slot again.", "assertive");
  }, [holdEndedWhileIdle, announce]);
  useEffect(() => {
    if (holdCancelled) announce("Hold cancelled. The slot is free again.");
  }, [holdCancelled, announce]);

  const [clockNowMs, setClockNowMs] = useState(() => Date.now());
  useEffect(() => {
    const interval = setInterval(() => setClockNowMs(Date.now()), 15_000);
    return () => clearInterval(interval);
  }, []);
  const lastReconciledAt = booking.data?.lastReconciledAt;
  const chainStatusStale =
    Boolean(booking.data?.contractId) &&
    (lastReconciledAt === null ||
      lastReconciledAt === undefined ||
      Math.floor(clockNowMs / 1000) - lastReconciledAt > RECONCILE_STALE_AFTER_SECONDS);

  // The booking poll is an event into the machine: it is how the page
  // learns the deposit locked on chain, or that the shop closed the date
  // and released the hold.
  const lastPolledRef = useRef<string | undefined>(undefined);
  const resumeRedirectedRef = useRef(false);
  useEffect(() => {
    const data = booking.data;
    if (!data) return;
    // Issue #269: if another tab/session moved this booking past deploy
    // while this tab is still resting before the lock flow, continue on
    // the resume route. Never mid-flow: a deploy this tab just submitted
    // also reads deploy-submitted/fund-built/confirming, and redirecting
    // then would interrupt funding. (The fetched-facts read in
    // useLockFlow redirects unconditionally, as upstream does.)
    const restingBeforeLock =
      (flow.status === "awaiting-payment" && !flow.contractId) ||
      (flow.status === "ready-to-lock" && !flow.contractId && !flow.deploySubmittedAtMs);
    if (
      !resumeBookingId &&
      !resumeRedirectedRef.current &&
      restingBeforeLock &&
      (data.resume.step === "deploy-submitted" ||
        data.resume.step === "fund-built" ||
        data.resume.step === "confirming")
    ) {
      resumeRedirectedRef.current = true;
      navigate(resumeUrl(data.id), { replace: true });
      return;
    }
    const key = `${data.id}:${data.escrowState}:${data.holdReleasedReason}:${data.contractId}:${data.resume.step}`;
    if (lastPolledRef.current === key) return;
    lastPolledRef.current = key;
    void dispatch({
      type: "booking-polled",
      escrowState: data.escrowState,
      holdReleasedReason: data.holdReleasedReason,
      contractId: data.contractId,
    });
  }, [booking.data, dispatch, flow, navigate, resumeBookingId]);

  // A signed-in client who already holds this slot gets that hold back
  // without tapping Hold again. The hold endpoint is idempotent for the
  // same wallet + slot.
  useEffect(() => {
    if (resumeAttemptedRef.current) return;
    // On the resume route the booking itself is the hold; never silently
    // re-hold an expired/declined booking the descriptor just ended.
    if (resumeBookingId) return;
    if (!session || !providerId || slotStartsAt === undefined || hold) return;
    resumeAttemptedRef.current = true;
    void dispatch({ type: "hold-requested", mode: "resume", hasSession: true });
  }, [session, providerId, slotStartsAt, hold, dispatch, resumeBookingId]);

  // Issue #269: /bookings/:bookingId/resume rebuilds the flow from the
  // server's resume descriptor. No sensitive data is read from browser
  // storage; another wallet's booking id simply 404s from the API.
  const resumeLoadedRef = useRef(false);
  useEffect(() => {
    if (!resumeBookingId || !session || resumeLoadedRef.current) return;
    resumeLoadedRef.current = true;
    setResumeError(undefined);
    setResumeSettled(false);
    void getBooking(resumeBookingId, session)
      .then((view) => {
        setBookingFacts(view);
        setResumeProviderId(view.provider.id);
        if (view.slotStartsAt) setResumeSlotStartsAt(view.slotStartsAt);
        const init = resumeInit(view.resume, view.serverTime);
        const holdEnded =
          view.resume.step === "expired" || view.resume.step === "declined" || view.resume.step === "terminal";
        if (!holdEnded) {
          setHold({
            bookingId: view.id,
            intakeAnswers: view.intakeAnswers,
            holdExpiresAt: view.holdExpiresAt ?? Math.floor(Date.now() / 1000),
            deposit: view.deposit,
            balance: view.balance,
            price: view.price,
            cancelDeadline: view.cancelDeadline,
            cancellationPolicy: view.cancellationPolicy,
            cancellationOutcome: view.cancellationOutcome,
            serverTime: view.serverTime,
            provider: view.provider,
          });
        }
        void dispatch({
          type: "resume-seeded",
          bookingId: view.id,
          holdExpiresAt: view.holdExpiresAt ?? Math.floor(Date.now() / 1000),
          contractId: view.contractId,
          phase: init.phase,
          deploySubmitted: init.deploySubmitted,
          pendingEnvelope: init.pendingEnvelope,
          notice: init.notice,
          holdEnded,
          nowMs: Date.now(),
        });
        setResumeSettled(true);
      })
      .catch((error: unknown) => {
        resumeLoadedRef.current = false;
        setResumeSettled(true);
        if (error instanceof ApiError && error.status === 401) {
          void dispatch({ type: "session-expired" });
          return;
        }
        setResumeError("This booking could not be found for your account.");
      });
  }, [resumeBookingId, session, dispatch]);

  // Issue #133: set the browser title to include the shop name and status.
  const shopName = hold?.provider.displayName ?? profile?.displayName ?? "Pactly";
  useEffect(() => {
    let statusWord = "";
    switch (phase) {
      case "idle":
        statusWord = "Hold the slot";
        break;
      case "building-deploy":
        statusWord = "Building deploy";
        break;
      case "confirming-escrow":
        statusWord = "Awaiting confirmation";
        break;
      case "awaiting-deploy-signature":
        statusWord = "Create your escrow";
        break;
      case "submitting-deploy":
        statusWord = "Deploying";
        break;
      case "deploy-failed":
        statusWord = "Deploy failed";
        break;
      case "deployed":
        statusWord = "Deployed";
        break;
      case "building-fund":
        statusWord = "Building fund";
        break;
      case "awaiting-fund-signature":
        statusWord = "Lock your deposit";
        break;
      case "submitting-fund":
        statusWord = "Funding";
        break;
      case "reconciling":
        statusWord = "Reconciling";
        break;
      default:
        statusWord = "Pactly";
    }
    document.title = hold ? `${shopName} - ${statusWord}` : "Pactly";
  }, [hold, phase, shopName]);

  // The booking's own intake questions and answers so far. Editable only
  // while this is still a hold.
  const intakeAnswers = booking.data?.intakeAnswers ?? hold?.intakeAnswers ?? [];
  const intakeEditable =
    Boolean(hold) && !isLocked && booking.data?.escrowState == null && !booking.data?.deploySubmitted;
  const lockBlockedReason = intakeEditable ? describeLockBlock(intakeAnswers) : undefined;
  const [lockShortfall, setLockShortfall] = useState<string | undefined>();

  const prefersReducedMotion = usePrefersReducedMotion();

  function handleUnauthorized(): void {
    void dispatch({ type: "session-expired" });
  }

  async function saveIntakeAnswers(answers: Record<string, string>): Promise<void> {
    if (!hold || !session) return;
    try {
      await updateIntakeAnswers(hold.bookingId, answers, session);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        handleUnauthorized();
      }
      throw error;
    }
    await booking.refetch();
  }

  async function refreshChainState(): Promise<void> {
    if (!hold || !session || !booking.data?.contractId || chainRefreshBusy) return;
    setChainRefreshBusy(true);
    setChainRefreshError(undefined);
    try {
      const refreshed = await reconcileBooking(hold.bookingId, session);
      queryClient.setQueryData(queryKeys.booking(hold.bookingId, session.walletAddress), refreshed);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        handleUnauthorized();
        return;
      }
      setChainRefreshError(
        error instanceof ApiError && error.code === "RECONCILE_RATE_LIMITED"
          ? error.message
          : "The chain check failed. The last known status is unchanged.",
      );
    } finally {
      setChainRefreshBusy(false);
    }
  }

  function ensureSessionAndHold(): void {
    void dispatch({
      type: "hold-requested",
      mode: "explicit",
      hasSession: Boolean(session),
      renewExpired: holdEndedWhileIdle,
    });
  }

  function handleCancelHold(): void {
    void dispatch({ type: "cancel-hold-requested" });
  }

  function runLockFlow(): void {
    void dispatch({ type: "lock-requested" });
  }

  function confirmEscrow(): void {
    void dispatch({ type: "escrow-confirmed", nowMs: Date.now() });
  }

  function cancelEscrowConfirmation(): void {
    void dispatch({ type: "escrow-confirmation-cancelled" });
  }

  function retryPendingSignature(): void {
    void dispatch({ type: "signature-retry-requested" });
  }

  function tryAgainAfterFailedDeploy(): void {
    if (session) setLockWalletConfirm({ kind: "flow", address: session.walletAddress, rebuild: true });
  }

  function confirmLockWallet(): void {
    if (!lockWalletConfirm || !session) return;
    const currentSession = session;
    if (
      signingAddressMismatch(lockWalletConfirm.address, session.walletAddress) ||
      signingAddressMismatch(lockWalletConfirm.address, currentSession?.walletAddress)
    ) {
      setLockWalletConfirm(undefined);
      void dispatch({ type: "flow-fatal", message: "The signing wallet changed. Refresh and try again." });
      return;
    }
    if (lockWalletConfirm.kind === "retry") {
      setLockWalletConfirm(undefined);
      retryPendingSignature();
      return;
    }
    setLockWalletConfirm(undefined);
    void dispatch({ type: "deploy-retry-requested" });
  }

  async function handleReschedule(newStartsAt: number): Promise<void> {
    if (!hold || !session) return;
    setRescheduleBusy(true);
    setRescheduleError(undefined);
    setRescheduleNotice(undefined);
    try {
      const moved = await rescheduleBooking(hold.bookingId, newStartsAt, session);
      const nowSeconds = Math.floor(Date.now() / 1000);
      setHold((current) =>
        current
          ? {
              ...current,
              cancelDeadline: moved.cancelDeadline,
              cancellationPolicy: moved.cancellationPolicy,
              cancellationOutcome: moved.cancellationOutcome,
              holdExpiresAt: moved.holdExpiresAt ?? current.holdExpiresAt,
              deposit: moved.deposit,
              balance: moved.balance,
              price: moved.price,
              provider: moved.provider,
              freeCancellationEnded: moved.cancelDeadline <= nowSeconds ? true : undefined,
            }
          : current,
      );
      setRescheduleNotice(
        `Moved to ${formatDeadline(newStartsAt)}. Your deposit stayed in the same escrow — no new contract.`,
      );
      navigate(`/book/${providerId}?slot=${newStartsAt}`, { replace: true });
      void booking.refetch();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        handleUnauthorized();
        return;
      }
      setRescheduleError(error instanceof ApiError ? error.message : "Connection dropped. Nothing changed.");
    } finally {
      setRescheduleBusy(false);
    }
  }

  const localReceived = localDeposit?.status === "received";
  // A client who already holds the USDC can lock without a bank transfer.
  const showLock = Boolean(hold);
  // Once the bank transfer is moving or in, the hold is no longer the
  // client's to give back from this screen.
  const canCancelHold = phase === "idle" && !localReceived && localDeposit?.status !== "paying";
  const insideFreeWindow =
    booking.data !== undefined && Math.floor(Date.now() / 1000) < booking.data.cancelDeadline;
  const rescheduleOptions = profile?.slots.filter((startsAt) => startsAt !== slotStartsAt).slice(0, 6) ?? [];
  const rescheduleGroups = profile ? groupSlotsByDay(rescheduleOptions, profile.timezone) : [];

  if (!providerId || slotStartsAt === undefined) {
    if (resumeBookingId && !resumeSettled && !resumeError) {
      return (
        <div className="page">
          <p>Loading this booking…</p>
        </div>
      );
    }
    return (
      <div className="page">
        <div className="banner banner--alert">
          <p>{resumeError ?? holdError?.message ?? "No slot was selected. Go back and pick one."}</p>
        </div>
        <p>
          <Link to="/discover">Back to Discover</Link>
        </p>
      </div>
    );
  }

  if (profileLoading) {
    return (
      <div className="page">
        <p>Loading this booking…</p>
      </div>
    );
  }

  if (profileError) {
    const notFound = profileError instanceof ApiError && profileError.code === "PROVIDER_NOT_FOUND";
    return (
      <div className="page">
        <div className="banner banner--alert">
          <p>{notFound ? "This provider isn't available." : "Connection dropped. Try again."}</p>
        </div>
        <p>
          <Link to="/discover">Back to Discover</Link>
        </p>
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  // Issue #349: the schedule comes from the booking (or, before a hold, the
  // provider) payload -- never recomputed from the shop's current window.
  const cancellationPolicy = resolvePolicy(
    hold?.cancellationPolicy ?? booking.data?.cancellationPolicy ?? profile.cancellationPolicy,
    profile.cancellationWindowHours,
  );
  const cancelDeadline =
    hold?.cancelDeadline ??
    booking.data?.cancelDeadline ??
    cancellationDeadlineForPolicy(cancellationPolicy, slotStartsAt);
  const freeCancellationEnded = hold
    ? hold.freeCancellationEnded === true || hold.cancelDeadline <= hold.serverTime
    : false;
  const cancellationSchedule = scheduleRows(cancellationPolicy);
  const depositAmount = hold?.deposit.amount ?? profile.deposit.amount;
  const balanceAmount = hold?.balance.amount;
  const waitingOn =
    phase === "awaiting-deploy-signature"
      ? "Create your escrow"
      : phase === "awaiting-fund-signature"
        ? "Lock your deposit"
        : undefined;
  const busy = phase !== "idle" && phase !== "deployed" && phase !== "deploy-failed";
  const lockInFlight = busy || waitingOn !== undefined;
  const actionLabel = phase === "deployed" ? "Continue funding" : undefined;
  const depositFacts = booking.data ?? bookingFacts;
  const seriesInfo = booking.data?.series ?? bookingFacts?.series;

  return (
    <div className="page booking-page">
      {lockWalletConfirm && (
        <WalletAddressConfirm
          address={lockWalletConfirm.address}
          confirmLabel={lockWalletConfirm.kind === "retry" ? t("wallet.confirmAndContinueSigning") : t("wallet.confirmAndLock")}
          busy={busy}
          onConfirm={confirmLockWallet}
          onCancel={() => setLockWalletConfirm(undefined)}
        />
      )}
      <div className={`booking-lanes${isLocked ? " booking-lanes--sealed" : ""}`}>
        <section className="booking-lane booking-lane--client">
          <h2 className="booking-lane__heading">YOUR SIDE</h2>
          <p className="booking-lane__appointment">
            {formatSlotWithZone(slotStartsAt, profile.timezone)}
          </p>
          <p className="booking-lane__meta">
            {SESSION_FORMAT_LABEL[profile.sessionFormat] ?? profile.sessionFormat} · {profile.sessionLengthMinutes} min
          </p>

          {seriesInfo && (
            <div className="booking-series-links">
              <p>
                Part of a series · session {seriesInfo.position} of {seriesInfo.occurrenceCount}
              </p>
              <Link to={`/me/bookings#series-${seriesInfo.id}`}>View series</Link>
              {seriesInfo.previousBookingId && (
                <Link to={resumeUrl(seriesInfo.previousBookingId)}>Previous occurrence</Link>
              )}
              {seriesInfo.nextBookingId && (
                <Link to={resumeUrl(seriesInfo.nextBookingId)}>Next occurrence</Link>
              )}
            </div>
          )}

          <div className="booking-summary">
            <div className="booking-summary__row">
              <span>Price</span>
              <strong>
                <TryAmount amount={hold?.price.amount ?? profile.price.amount} currency={depositQuote?.quote.fiat.currency} />
              </strong>
            </div>
            <div className="booking-summary__row">
              <span>Deposit, locked now</span>
              <strong>
                <TryAmount amount={depositAmount} currency={depositQuote?.quote.fiat.currency} />
              </strong>
            </div>
            {depositQuote && (
              <div className="booking-summary__row quote-equivalent">
                <span>Indicative equivalent</span>
                <strong>
                  {formatFiatAmount(depositQuote.quote.fiat.amount)} {depositQuote.quote.fiat.currency}
                  {displayedQuoteIsStale(depositQuote) ? " · price is old" : ` · indicative · ${formatQuoteExpiry(depositQuote.quote.expiresAt)}`}
                </strong>
              </div>
            )}
            {quoteError && (
              <p ref={quoteErrorRef} className="banner banner--alert" data-notice="alert" tabIndex={-1} style={{ marginTop: "var(--space-3)" }}>
                {quoteError}
              </p>
            )}
            {balanceAmount && (
              <div className="booking-summary__row">
                <span>Balance, due before the session</span>
                <strong>
                  <TryAmount amount={balanceAmount} currency={depositQuote?.quote.fiat.currency} />
                </strong>
              </div>
            )}
            <div className="booking-summary__row">
              <span>Free cancellation until</span>
              <strong>{freeCancellationEnded ? "already passed" : formatDeadline(cancelDeadline)}</strong>
            </div>
          </div>

          {hold && (
            <IntakeAnswersForm
              answers={intakeAnswers}
              editable={intakeEditable}
              onSave={saveIntakeAnswers}
            />
          )}

          <div className="booking-summary-note">
            <b>YOUR PROTECTION</b>
            <p>
              {freeCancellationEnded
                ? "The free-cancellation window has ended for this appointment. A cancellation from here goes through resolution under the booking policy."
                : `Your booking policy says cancelling before ${formatDeadline(cancelDeadline)} returns all ${formatTryAmount(depositAmount)} through resolution.`}{" "}
              You (as approver) or the provider may sign the supported resolution; Pactly resolves a dispute only after one is opened on
              chain.
            </p>
            <ul aria-label="Cancellation schedule" style={{ margin: "var(--space-2) 0 0", paddingLeft: "1.1rem" }}>
              {cancellationSchedule.map((row) => (
                <li key={`${row.hoursBefore}-${row.refundBps}`}>{row.label}</li>
              ))}
            </ul>
            <p style={{ marginTop: "var(--space-2)" }}>
              If the shop cancels or does not show up, the client gets {formatTryAmount(depositAmount)} back. A client no-show gives the deposit to the shop.
            </p>
          </div>

          {needsSignIn && (
            <div className="banner banner--alert" data-notice="alert">
              <p>Your session ended. Sign in again to continue.</p>
            </div>
          )}

          {holdError && (
            <div className="banner banner--alert" data-notice="alert">
              <p>{holdError.message}</p>
              {holdError.message.includes("My bookings") && (
                <p style={{ marginTop: "var(--space-3)" }}>
                  <Link to="/me/bookings">Open My bookings</Link>
                </p>
              )}
              {holdError.sameDaySlots && holdError.sameDaySlots.length > 0 && (
                <div className="slot-day__chips" style={{ marginTop: "var(--space-3)" }}>
                  {holdError.sameDaySlots.map((startsAt) => (
                    <Link key={startsAt} to={`/book/${providerId}?slot=${startsAt}`} className="slot-chip tabular-nums">
                      {formatSlotWithZone(startsAt, profile.timezone)}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {!hold && (
            <div className="booking-pay">
              <h2 className="booking-step">Step 1 · Hold the slot</h2>
              {holdEndedWhileIdle && (
                <div className="banner" role="status">
                  <p>Your hold ended. Hold this slot again.</p>
                </div>
              )}
              {holdCancelled && (
                <div className="banner" role="status">
                  <p>Hold cancelled. The slot is free again.</p>
                </div>
              )}
              <div className="field">
                <label htmlFor="booking-client-email">Email for the shop (optional)</label>
                <input
                  id="booking-client-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={clientEmail}
                  onChange={(event) => setClientEmail(event.target.value)}
                />
              </div>
              <button type="button" className="button-primary" onClick={ensureSessionAndHold} disabled={connecting || holdMutation.isPending} aria-label={session ? "Hold this slot" : "Sign in and hold this slot"}>
                {connecting ? "Signing you in…" : holdMutation.isPending ? "Holding your slot…" : session ? "Hold this slot" : "Sign in and hold this slot"}
              </button>
            </div>
            )}

          {hold && !isLocked && (
            <div className="booking-pay">
              <h2 ref={stepHeadingRef} tabIndex={-1} className="booking-step">Step 1 · Slot held{holdSecondsLeft !== undefined ? ` · ${formatCountdown(holdSecondsLeft)} left` : ""}</h2>
              <h2 className="booking-step">Step 2 · Pay the deposit by bank transfer</h2>
              <p className="local-deposit__how">
                Send the deposit in {currencyUnavailable ? "your anchor currency" : anchorCurrency} to the bank details below. Trustless Work holds it in escrow — not Pactly, not the provider.
              </p>

              <div className="booking-pay__action">
                {!localDeposit && (
                  <button
                    type="button"
                    className="button-primary"
                    onClick={() => void startLocalCurrency()}
                    disabled={localBusy || quoteBusy}
                    aria-label="Get bank details"
                  >
                    {quoteBusy ? "Refreshing the price…" : localBusy ? "Opening the transfer…" : "Get bank details"}
                  </button>
                )}
                {localDeposit && (
                  <LocalCurrencyPanel
                    deposit={localDeposit}
                    amount={depositAmount}
                    busy={localBusy}
                    onSimulate={() => void handleSimulate()}
                    onRetry={() => void retryFailedDeposit()}
                    onSubmitIdentity={(fields) => submitLocalDepositIdentityFields(fields)}
                    onOpenInteractive={() => {
                      if (localDeposit.interactiveUrl) openInteractivePopup(localDeposit.interactiveUrl);
                    }}
                    newFigure={
                      depositQuote && !displayedQuoteIsStale(depositQuote)
                        ? formatFiatAmount(depositQuote.quote.fiat.amount)
                        : undefined
                    }
                    onAcceptQuote={() => void startLocalCurrency()}
                  />
                )}
                {localReceived && (
                  <>
                    <h2 className="booking-step">Step 3 · Lock the deposit</h2>
                    {phase === "deploy-failed" ? (
                      <button type="button" className="button-primary" onClick={tryAgainAfterFailedDeploy} aria-label="Try again">
                        Try again
                      </button>
                    ) : phase === "confirming-escrow" ? (
                      <p className="escrow-lane__notice">Check the escrow ID, then confirm to sign.</p>
                    ) : (
                      <LockButton
                        waitingOn={waitingOn}
                        actionLabel={actionLabel}
                        depositAmount={hold?.deposit.amount}
                        disabled={lockInFlight}
                        blockedReason={lockBlockedReason}
                        shortfallReason={lockShortfall}
                        onClick={() => void runLockFlow()}
                        onOpenWalletAgain={() => void retryPendingSignature()}
                      />
                    )}
                  </>
                )}
                {localNotice && (
                  <p className="escrow-lane__notice" data-notice="status">
                    {localNotice}
                  </p>
                )}
                {canCancelHold && (
                  <button type="button" className="button-ghost" onClick={() => void handleCancelHold()} disabled={cancellingHold}>
                    {cancellingHold ? "Cancelling the hold…" : "Cancel this hold"}
                  </button>
                )}
              </div>
            </div>
          )}
        </section>

        {booking.data?.anchorTransactionId && (
          <p className="escrow-lane__notice" style={{ overflowWrap: "anywhere" }}>
            Bank transfer reference:{" "}
            <span className="tabular-nums" style={{ userSelect: "all" }}>{booking.data.anchorTransactionId}</span>
          </p>
        )}

        <EscrowLane
          depositAmount={depositAmount}
          holdCountdownLabel={hold && !isLocked ? formatCountdown(holdSecondsLeft) : undefined}
          contractId={contractId}
          showProof={isLocked}
          stateLabel={!hold ? "Hold the slot to pay" : escrowStateLabel(phase)}
          stateDetail={escrowStateDetail(phase)}
          contractHistory={depositFacts?.contractHistory}
        >
          {chainStatusStale && booking.data && (
            <div className="escrow-lane__notice" role="status">
              <p>
                {lastReconciledAt == null
                  ? "The chain status has not been checked yet."
                  : `Status last checked ${new Date(lastReconciledAt * 1000).toLocaleString()}.`}
              </p>
              <button
                type="button"
                className="button-ghost"
                onClick={() => void refreshChainState()}
                disabled={chainRefreshBusy}
              >
                {chainRefreshBusy ? "Checking chain…" : "Refresh status"}
              </button>
              {chainRefreshError && (
                <p className="escrow-lane__notice--alert" data-notice="alert">
                  {chainRefreshError}
                </p>
              )}
            </div>
          )}
          {showLock && !isLocked && phase === "confirming-escrow" && escrowConfirmation && (
            <EscrowConfirmation
              contractId={escrowConfirmation.contractId}
              onConfirm={() => void confirmEscrow()}
              onCancel={cancelEscrowConfirmation}
            />
          )}
          {showLock && !isLocked && phase !== "confirming-escrow" && (
            <>
              {phase === "deploy-failed" ? (
                <button type="button" className="button-escrow" onClick={tryAgainAfterFailedDeploy} aria-label="Try again">
                  Try again
                </button>
              ) : (
                <LockButton
                  waitingOn={waitingOn}
                  actionLabel={actionLabel}
                  depositAmount={hold?.deposit.amount}
                  disabled={lockInFlight}
                  blockedReason={lockBlockedReason}
                  shortfallReason={lockShortfall}
                  onClick={() => void runLockFlow()}
                  onOpenWalletAgain={() => void retryPendingSignature()}
                />
              )}
              {phase === "reconciling-slow" && (
                <p className="escrow-lane__notice" data-notice="status">
                  This is taking longer than usual. Your deposit is safe; check My bookings shortly.
                </p>
              )}
              {flowNotice && (
                <p className="escrow-lane__notice" data-notice="status">
                  {flowNotice}
                </p>
              )}
              {escrowUnavailable && <EscrowConfirmation unavailableMessage={flowFatalError} />}
              {flowFatalError && !escrowUnavailable && (
                <p ref={flowFatalErrorRef} className="escrow-lane__notice escrow-lane__notice--alert" data-notice="alert" tabIndex={-1}>
                  {flowFatalError}
                </p>
              )}
            </>
          )}
          {isLocked && (
            <div className={`seal-wrap${prefersReducedMotion ? "" : " seal-wrap--animated"}`}>
              <Seal />
              <p className="seal-wrap__title">You're set.</p>
              <p className="seal-wrap__subtitle">Your deposit is held in escrow by Trustless Work.</p>
              {insideFreeWindow && rescheduleOptions.length > 0 && (
                <div style={{ marginTop: "var(--space-4)" }}>
                  <p className="seal-wrap__subtitle">
                    Picked the wrong hour? Move this booking to another open time. Your deposit and contract stay exactly
                    where they are.
                  </p>
                  <div role="region" aria-label="Other open times for this booking">
                    {rescheduleGroups.map((group, index) => {
                      const headingId = `reschedule-day-${group.dateISO}-${index}`;
                      return (
                        <section className="slot-day" key={`${group.dateISO}-${index}`} aria-labelledby={headingId}>
                          <h3 id={headingId} className="slot-day__label" aria-label={group.dayAriaLabel}>
                            {group.dayLabel}
                          </h3>
                          <ul className="slot-day__chips" role="list">
                            {group.slots.map((startsAt) => (
                              <li key={startsAt}>
                                <button
                                  type="button"
                                  className="slot-chip tabular-nums"
                                  aria-label={`${group.dayAriaLabel} · ${formatSlotWithZone(startsAt, profile.timezone)}`}
                                  disabled={rescheduleBusy}
                                  onClick={() => void handleReschedule(startsAt)}
                                >
                                  {formatSlotWithZone(startsAt, profile.timezone)}
                                </button>
                              </li>
                            ))}
                          </ul>
                        </section>
                      );
                    })}
                  </div>
                </div>
              )}
              {rescheduleNotice && (
                <p className="escrow-lane__notice" data-notice="status">
                  {rescheduleNotice}
                </p>
              )}
              {rescheduleError && (
                <p className="escrow-lane__notice escrow-lane__notice--alert" data-notice="alert">
                  {rescheduleError}
                </p>
              )}
              <Link to="/discover" className="button-ghost" style={{ marginTop: "var(--space-2)", textDecoration: "none" }}>
                Back to Discover
              </Link>
            </div>
          )}
        </EscrowLane>

        <section className="booking-lane booking-lane--provider">
          <ProviderHeader
            displayName={hold?.provider.displayName ?? profile.displayName}
            title={hold?.provider.title ?? profile.title}
            location={profile.location}
            categoryName={profile.category.name}
            isApproved={profile.isApproved}
            verifiedSessionCount={profile.verifiedSessionCount}
            providerCancellationCount={profile.providerCancellationCount}
            photoSrc={providerPhotoSrc(profile.id)}
            compact
          />
          <div style={{ marginTop: "var(--space-4)" }}>
            <DepositPill
              amount={depositAmount}
              cancellationWindowHours={cancellationPolicy.tiers[0]?.hoursBefore ?? profile.cancellationWindowHours}
              freeCancellationEnded={freeCancellationEnded || undefined}
            />
          </div>
          <div className="booking-summary-note booking-summary-note--pro">
            <b>THE PROVIDER'S PROTECTION</b>
            <p>
              A late cancellation or no-show enters resolution under the same booking policy. Neither side can move the deposit
              alone -- the release signer, approver and, for a dispute, Pactly as resolver each sign their own role.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
