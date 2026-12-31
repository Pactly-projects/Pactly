/**
 * Issue #348: managing a live booking series -- a per-occurrence preview of
 * what "end the series" will do, and the bulk cancellation itself.
 *
 * The normal cancellation rule still applies to each future occurrence on
 * its own: a locked occurrence before its deadline is refunded, after it is
 * forfeited (`computeSuggestedOutcome("client-cancel", ...)`); an unpaid hold
 * is simply released. Releases, disputes and past occurrences are listed
 * but never touched. Each locked occurrence still builds its own unsigned
 * dispute transaction (one booking per transaction); the caller signs and
 * submits each one. Calling this again is idempotent per occurrence: an
 * occurrence already submitted, disputed, refunded or released is skipped.
 */
import type { EscrowAdapter } from "../escrow/interface.js";
import { defaultEscrowAdapter } from "../escrow/trustless-work/client.js";
import { getEscrowLifecycleForBookings } from "../escrow/trustless-work/reconciler.js";
import { getBookingSeriesById, listSeriesOccurrences } from "../db/bookingSeries.js";
import { getBookingById, type BookingRow } from "../db/bookings.js";
import { getProviderProfileById } from "../db/providerProfiles.js";
import type { Db } from "../db/client.js";
import type { DisputeOutcome, EscrowState } from "../db/schema.js";
import { systemClock } from "../clock.js";
import {
  BookingActionPendingError,
  BookingEscrowStateError,
  BookingHoldExpiredError,
  BookingNotFoundError,
  InvalidDisputeReasonError,
  SeriesNotFoundError,
  DisputeWindowClosedError,
  ReleasedDepositError,
  cancelHold,
  openDispute,
  type Money,
} from "./booking.js";
import { computeSuggestedOutcome } from "./disputePolicy.js";

const ASSET = "USDC";

export type SeriesEndOutcome = "refund" | "forfeit" | "hold" | "none";
export type SeriesEndAction = "dispute" | "cancel-hold" | "none";
export type SeriesEndSkipReason =
  | "past"
  | "released"
  | "refunded"
  | "disputed"
  | "resolved"
  | "in-progress"
  | "expired"
  | "declined"
  | "ended";

export interface SeriesEndPreviewOccurrence {
  bookingId: string;
  slotStartsAt: number;
  deposit: Money;
  outcome: SeriesEndOutcome;
  action: SeriesEndAction;
  eligible: boolean;
  reason?: SeriesEndSkipReason;
  suggestedOutcome?: DisputeOutcome;
  escrowState: EscrowState | null;
}

export interface SeriesEndPreview {
  seriesId: string;
  serverTime: number;
  occurrences: SeriesEndPreviewOccurrence[];
  eligibleCount: number;
  refundCount: number;
  forfeitCount: number;
}

export type SeriesEndResultStatus = "built" | "hold-cancelled" | "skipped" | "failed";

export interface SeriesEndResultItem {
  bookingId: string;
  slotStartsAt: number | null;
  outcome: SeriesEndOutcome;
  status: SeriesEndResultStatus;
  /** Present when `status === "built"`: the unsigned dispute XDR for this
   * one booking, and the Trustless Work transaction hash that built it. */
  unsignedXdr?: string;
  txHash?: string;
  suggestedOutcome?: DisputeOutcome;
  /** Present for a skipped or failed occurrence. */
  reason?: string;
  code?: string;
  message?: string;
}

export interface EndBookingSeriesResult {
  seriesId: string;
  serverTime: number;
  results: SeriesEndResultItem[];
  succeeded: string[];
  failed: string[];
  skipped: string[];
}

type OccurrenceClass =
  | { eligible: true; outcome: SeriesEndOutcome; action: SeriesEndAction; suggestedOutcome?: DisputeOutcome }
  | { eligible: false; outcome: "none"; action: "none"; reason: SeriesEndSkipReason };

function classifyOccurrence(
  booking: BookingRow,
  slotStartsAt: number,
  lifecycleAction: string | undefined,
  now: number,
): OccurrenceClass {
  if (slotStartsAt < now) {
    return { eligible: false, outcome: "none", action: "none", reason: "past" };
  }
  if (booking.escrowState === "released") {
    return { eligible: false, outcome: "none", action: "none", reason: "released" };
  }
  if (booking.escrowState === "refunded") {
    return { eligible: false, outcome: "none", action: "none", reason: "refunded" };
  }
  if (lifecycleAction === "disputed") {
    return { eligible: false, outcome: "none", action: "none", reason: "disputed" };
  }
  if (lifecycleAction === "resolved" || lifecycleAction === "released") {
    return { eligible: false, outcome: "none", action: "none", reason: "resolved" };
  }
  if (booking.escrowDisputeSubmittedAt !== null) {
    return { eligible: false, outcome: "none", action: "none", reason: "in-progress" };
  }
  if (booking.escrowState === "locked") {
    const suggested = computeSuggestedOutcome("client-cancel", booking, now);
    return {
      eligible: true,
      outcome: suggested === "refund-client" ? "refund" : "forfeit",
      action: "dispute",
      ...(suggested ? { suggestedOutcome: suggested } : {}),
    };
  }
  if (booking.escrowState === null) {
    if (booking.declinedAt !== null) {
      return { eligible: false, outcome: "none", action: "none", reason: "declined" };
    }
    if (booking.holdReleasedAt !== null) {
      return { eligible: false, outcome: "none", action: "none", reason: "ended" };
    }
    if (booking.holdExpiresAt !== null && booking.holdExpiresAt < now) {
      return { eligible: false, outcome: "none", action: "none", reason: "expired" };
    }
    return { eligible: true, outcome: "hold", action: "cancel-hold" };
  }
  return { eligible: false, outcome: "none", action: "none", reason: "ended" };
}

async function requireOwnedSeries(db: Db, seriesId: string, walletAddress: string) {
  const series = await getBookingSeriesById(db, seriesId);
  if (!series) throw new SeriesNotFoundError();
  if (series.clientWalletAddress !== walletAddress) {
    throw new SeriesNotFoundError();
  }
  return series;
}

/** Lists every occurrence with its per-occurrence outcome before the client
 * confirms. Future locked occurrences show refund or forfeit; unpaid holds
 * show "hold". Disputed, released, refunded, past and expired occurrences
 * are listed but marked not eligible. */
export async function getSeriesEndPreview(
  db: Db,
  seriesId: string,
  walletAddress: string,
  now: number = systemClock.nowSeconds(),
): Promise<SeriesEndPreview> {
  await requireOwnedSeries(db, seriesId, walletAddress);
  const rows = await listSeriesOccurrences(db, seriesId);
  const lifecycles = await getEscrowLifecycleForBookings(
    db,
    rows.map((row) => row.booking),
  );
  const occurrences: SeriesEndPreviewOccurrence[] = rows.map(({ booking, slotStartsAt }) => {
    const lifecycleAction = lifecycles.get(booking.id)?.action;
    const classified = classifyOccurrence(booking, slotStartsAt, lifecycleAction, now);
    return {
      bookingId: booking.id,
      slotStartsAt,
      deposit: { amount: booking.depositAmount, asset: ASSET },
      outcome: classified.outcome,
      action: classified.action,
      eligible: classified.eligible,
      ...(classified.eligible ? {} : { reason: classified.reason }),
      ...(classified.eligible && classified.suggestedOutcome ? { suggestedOutcome: classified.suggestedOutcome } : {}),
      escrowState: booking.escrowState,
    };
  });
  return {
    seriesId,
    serverTime: now,
    occurrences,
    eligibleCount: occurrences.filter((occurrence) => occurrence.eligible).length,
    refundCount: occurrences.filter((occurrence) => occurrence.eligible && occurrence.outcome === "refund").length,
    forfeitCount: occurrences.filter((occurrence) => occurrence.eligible && occurrence.outcome === "forfeit").length,
  };
}

export interface EndBookingSeriesOptions {
  now?: number;
  adapter?: EscrowAdapter;
  /** Retry of a partial failure: only process these occurrence ids. Others
   * are left untouched. */
  bookingIds?: string[];
}

/** Applies the normal cancellation rule to every eligible future
 * occurrence. Returns per-occurrence results so the caller can sign each
 * built transaction and report (or retry) only the ones that failed. */
export async function endBookingSeries(
  db: Db,
  seriesId: string,
  walletAddress: string,
  options: EndBookingSeriesOptions = {},
): Promise<EndBookingSeriesResult> {
  const now = options.now ?? systemClock.nowSeconds();
  const adapter = options.adapter ?? defaultEscrowAdapter;
  await requireOwnedSeries(db, seriesId, walletAddress);
  const rows = await listSeriesOccurrences(db, seriesId);
  const lifecycles = await getEscrowLifecycleForBookings(
    db,
    rows.map((row) => row.booking),
  );

  const requested = options.bookingIds ? new Set(options.bookingIds) : undefined;
  const results: SeriesEndResultItem[] = [];

  for (const { booking: listedBooking, slotStartsAt } of rows) {
    if (requested && !requested.has(listedBooking.id)) continue;
    // Re-read so a hold cancelled earlier in this loop is never processed
    // twice, and so concurrent state changes are respected.
    const booking = (await getBookingById(db, listedBooking.id)) ?? listedBooking;
    const lifecycleAction = lifecycles.get(listedBooking.id)?.action;
    const classified = classifyOccurrence(booking, slotStartsAt, lifecycleAction, now);

    if (!classified.eligible) {
      results.push({
        bookingId: booking.id,
        slotStartsAt,
        outcome: "none",
        status: "skipped",
        reason: classified.reason,
      });
      continue;
    }

    if (classified.action === "cancel-hold") {
      try {
        await cancelHold(db, booking.id, walletAddress, now);
        results.push({
          bookingId: booking.id,
          slotStartsAt,
          outcome: "hold",
          status: "hold-cancelled",
        });
      } catch (error) {
        if (error instanceof BookingHoldExpiredError || error instanceof BookingEscrowStateError) {
          results.push({
            bookingId: booking.id,
            slotStartsAt,
            outcome: "hold",
            status: "skipped",
            reason: "ended",
            code: error.name,
            message: error.message,
          });
        } else if (error instanceof BookingNotFoundError) {
          results.push({
            bookingId: booking.id,
            slotStartsAt,
            outcome: "hold",
            status: "skipped",
            reason: "ended",
            code: "BOOKING_NOT_FOUND",
            message: error.message,
          });
        } else {
          results.push({
            bookingId: booking.id,
            slotStartsAt,
            outcome: "hold",
            status: "failed",
            code: "CANCEL_HOLD_FAILED",
            // An unexpected error can carry upstream or internal detail: never echo it.
            message: "This hold could not be cancelled. Try again.",
          });
        }
      }
      continue;
    }

    try {
      const built = await openDispute(
        db,
        booking.id,
        walletAddress,
        "client-cancel",
        adapter,
        now,
      );
      results.push({
        bookingId: booking.id,
        slotStartsAt,
        outcome: classified.outcome,
        status: "built",
        unsignedXdr: built.unsignedXdr,
        txHash: built.txHash,
        ...(built.suggestedOutcome ? { suggestedOutcome: built.suggestedOutcome } : {}),
      });
    } catch (error) {
      if (
        error instanceof BookingActionPendingError ||
        (error instanceof BookingEscrowStateError && /already has an open dispute|no chain-confirmed evidence/.test(error.message))
      ) {
        results.push({
          bookingId: booking.id,
          slotStartsAt,
          outcome: classified.outcome,
          status: "skipped",
          reason: "in-progress",
          code: error.name,
          message: error.message,
        });
      } else if (error instanceof ReleasedDepositError) {
        results.push({
          bookingId: booking.id,
          slotStartsAt,
          outcome: classified.outcome,
          status: "skipped",
          reason: "released",
          code: "DEPOSIT_RELEASED",
          message: error.message,
        });
      } else if (
        error instanceof InvalidDisputeReasonError ||
        error instanceof DisputeWindowClosedError ||
        error instanceof BookingEscrowStateError
      ) {
        results.push({
          bookingId: booking.id,
          slotStartsAt,
          outcome: classified.outcome,
          status: "failed",
          code: error.name,
          message: error.message,
        });
      } else {
        results.push({
          bookingId: booking.id,
          slotStartsAt,
          outcome: classified.outcome,
          status: "failed",
          code: "END_SERIES_FAILED",
          // An unexpected error can carry upstream or internal detail: never echo it.
          message: "This occurrence could not be cancelled. Try again.",
        });
      }
    }
  }

  return {
    seriesId,
    serverTime: now,
    results,
    succeeded: results
      .filter((result) => result.status === "built" || result.status === "hold-cancelled")
      .map((result) => result.bookingId),
    failed: results
      .filter((result) => result.status === "failed")
      .map((result) => result.bookingId),
    skipped: results
      .filter((result) => result.status === "skipped")
      .map((result) => result.bookingId),
  };
}
