/**
 * SQL for issue #347's `booking_series` table and its occurrence rows.
 * Every claim/update that touches more than one occurrence runs inside one
 * synchronous immediate transaction so a series is held, locked or expired
 * as a unit.
 */
import { and, asc, eq, gte, inArray, isNotNull, isNull, lt, ne, or } from "drizzle-orm";

import type { Db } from "./client.js";
import { availabilitySlots, bookingSeries, bookings, type BookingSeriesRow, type SeriesState } from "./schema.js";
import type { BookingRow } from "./bookings.js";

export type { BookingSeriesRow } from "./schema.js";

export interface NewBookingSeries {
  id: string;
  providerProfileId: string;
  clientWalletAddress: string;
  clientEmail: string | null;
  timezone: string;
  intervalWeeks: number;
  occurrenceCount: number;
  firstStartsAt: number;
  state: SeriesState;
  holdExpiresAt: number;
  createdAt: number;
}

export interface NewSeriesOccurrence {
  id: string;
  providerProfileId: string;
  clientWalletAddress: string;
  clientEmail: string | null;
  tokenAddress: string;
  depositAmount: string;
  balanceAmount: string;
  cancelDeadline: number;
  /** Issue #349: frozen cancellation policy copied from the shop at hold. */
  cancellationPolicy?: string | null;
  intakeAnswers: string;
  slotId: string;
  holdExpiresAt: number;
  createdAt: number;
  seriesId: string;
}

export interface SeriesOccurrenceRow {
  booking: BookingRow;
  slotStartsAt: number;
}

/** Active-booking predicate shared by the pre-check and the transactional
 * claim: a non-refunded escrow, or an unexpired pending hold. */
function activeSlotBooking(slotIds: string[], now: number) {
  return and(
    inArray(bookings.slotId, slotIds),
    or(
      and(isNotNull(bookings.escrowState), ne(bookings.escrowState, "refunded")),
      and(isNull(bookings.escrowState), gte(bookings.holdExpiresAt, now)),
    ),
  );
}

/** Slot ids that already have an active booking at `now`, for naming every
 * conflicting occurrence before attempting the write transaction. */
export async function listTakenSlotIdsForSeries(db: Db, slotIds: string[], now: number): Promise<Set<string>> {
  if (slotIds.length === 0) return new Set();
  const rows = await db
    .select({ slotId: bookings.slotId })
    .from(bookings)
    .where(activeSlotBooking(slotIds, now));
  return new Set(rows.map((row) => row.slotId).filter((slotId): slotId is string => slotId !== null));
}

/** Inserts the series and all of its occurrence bookings in one transaction.
 * If any slot has become taken the transaction changes nothing and returns
 * the taken slot ids. */
export async function insertBookingSeriesWithOccurrencesIfSlotsFree(
  db: Db,
  series: NewBookingSeries,
  occurrences: NewSeriesOccurrence[],
  now: number,
): Promise<{ inserted: boolean; takenSlotIds: string[] }> {
  const slotIds = occurrences.map((occurrence) => occurrence.slotId);
  return db.transaction(
    (tx) => {
      const taken = slotIds.length === 0
        ? []
        : tx
            .select({ slotId: bookings.slotId })
            .from(bookings)
            .where(activeSlotBooking(slotIds, now))
            .all()
            .map((row) => row.slotId)
            .filter((slotId): slotId is string => slotId !== null);
      if (taken.length > 0) {
        return { inserted: false, takenSlotIds: [...new Set(taken)] };
      }
      tx.insert(bookingSeries)
        .values({
          id: series.id,
          providerProfileId: series.providerProfileId,
          clientWalletAddress: series.clientWalletAddress,
          clientEmail: series.clientEmail,
          timezone: series.timezone,
          intervalWeeks: series.intervalWeeks,
          occurrenceCount: series.occurrenceCount,
          firstStartsAt: series.firstStartsAt,
          state: series.state,
          holdExpiresAt: series.holdExpiresAt,
          createdAt: series.createdAt,
        })
        .run();
      for (const occurrence of occurrences) {
        tx.insert(bookings)
          .values({
            id: occurrence.id,
            providerProfileId: occurrence.providerProfileId,
            clientWalletAddress: occurrence.clientWalletAddress,
            clientEmail: occurrence.clientEmail,
            tokenAddress: occurrence.tokenAddress,
            depositAmount: occurrence.depositAmount,
            balanceAmount: occurrence.balanceAmount,
            cancelDeadline: occurrence.cancelDeadline,
            cancellationPolicy: occurrence.cancellationPolicy ?? null,
            balanceState: "unpaid",
            intakeAnswers: occurrence.intakeAnswers,
            slotId: occurrence.slotId,
            holdExpiresAt: occurrence.holdExpiresAt,
            createdAt: occurrence.createdAt,
            seriesId: occurrence.seriesId,
          })
          .run();
      }
      return { inserted: true, takenSlotIds: [] };
    },
    { behavior: "immediate" },
  );
}

export async function getBookingSeriesById(db: Db, id: string): Promise<BookingSeriesRow | undefined> {
  const rows = await db.select().from(bookingSeries).where(eq(bookingSeries.id, id)).limit(1);
  return rows[0];
}

export async function listSeriesOccurrences(db: Db, seriesId: string): Promise<SeriesOccurrenceRow[]> {
  const rows = await db
    .select({ booking: bookings, slotStartsAt: availabilitySlots.startsAt })
    .from(bookings)
    .innerJoin(availabilitySlots, eq(bookings.slotId, availabilitySlots.id))
    .where(eq(bookings.seriesId, seriesId))
    .orderBy(asc(availabilitySlots.startsAt));
  return rows.map((row) => ({ booking: row.booking, slotStartsAt: row.slotStartsAt }));
}

export async function updateBookingSeriesState(db: Db, id: string, state: SeriesState): Promise<void> {
  await db.update(bookingSeries).set({ state }).where(eq(bookingSeries.id, id));
}

/** Marks a held series as expired and makes sure every still-unexpired
 * occurrence loses its slot in the same write. Because all occurrences share
 * one expiry this normally changes only the series state; the occurrence
 * update is the explicit "release together" guarantee. */
export function expireBookingSeriesHoldsSync(db: Db, now: number): number {
  return db.transaction(
    (tx) => {
      const expired = tx
        .select({ id: bookingSeries.id })
        .from(bookingSeries)
        .where(and(eq(bookingSeries.state, "held"), lt(bookingSeries.holdExpiresAt, now)))
        .all();
      if (expired.length === 0) return 0;
      const ids = expired.map((row) => row.id);
      tx.update(bookings)
        .set({ holdExpiresAt: now - 1 })
        .where(
          and(
            inArray(bookings.seriesId, ids),
            isNull(bookings.escrowState),
            gte(bookings.holdExpiresAt, now),
          ),
        )
        .run();
      tx.update(bookingSeries)
        .set({ state: "expired" })
        .where(inArray(bookingSeries.id, ids))
        .run();
      return expired.length;
    },
    { behavior: "immediate" },
  );
}

export interface RecordSeriesNativeLock {
  seriesId: string;
  occurrenceIds: string[];
  contractId: string;
  txHash: string;
  holdExpiresAt: number;
  now: number;
}

/** Persists one native `create_bookings` invocation across every occurrence:
 * each row gets the shared native contract id and deploy evidence, while
 * `escrow_state` stays null until the event worker/reconciler confirms each
 * occurrence's own `Locked` event (AD-1). */
export function recordSeriesNativeLockSync(db: Db, input: RecordSeriesNativeLock): void {
  db.transaction(
    (tx) => {
      const updated = tx
        .update(bookings)
        .set({
          escrowContractId: input.contractId,
          escrowDeployTxHash: input.txHash,
          deploySubmittedAt: input.now,
          holdExpiresAt: input.holdExpiresAt,
        })
        .where(and(inArray(bookings.id, input.occurrenceIds), isNull(bookings.escrowState)))
        .run();
      if (updated.changes !== input.occurrenceIds.length) {
        throw new Error("Series occurrences changed while the native batch lock was in flight");
      }
      tx.update(bookingSeries)
        .set({ state: "locked", holdExpiresAt: input.holdExpiresAt })
        .where(and(eq(bookingSeries.id, input.seriesId), eq(bookingSeries.state, "held")))
        .run();
    },
    { behavior: "immediate" },
  );
}
