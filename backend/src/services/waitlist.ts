/**
 * Waitlist service: allows clients to join a waitlist for a shop's date
 * when no open slots are available. One entry per client per shop per date.
 * Does not hold a slot or take a deposit.
 */
import { randomUUID } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";

import type { Db } from "../db/client.js";
import { MAX_PENDING_HOLDS_PER_WALLET } from "../db/bookings.js";
import { providerProfiles, waitlistEntries, waitlistEvents } from "../db/schema.js";
import { getProviderProfileById } from "../db/providerProfiles.js";
import { listOpenSlotsInRange } from "../db/availabilitySlots.js";
import { utcDateFor } from "../db/closedDates.js";

export class ProviderNotFoundError extends Error {
  constructor(message = "No provider was found with that id.") {
    super(message);
    this.name = "ProviderNotFoundError";
  }
}

export class WaitlistEntryExistsError extends Error {
  readonly waitlistEntryId: string;
  constructor(waitlistEntryId: string) {
    super("You're already on the waitlist for this date.");
    this.name = "WaitlistEntryExistsError";
    this.waitlistEntryId = waitlistEntryId;
  }
}

export class WaitlistSlotsAvailableError extends Error {
  constructor(message = "This date has open slots. Please book one instead of joining the waitlist.") {
    super(message);
    this.name = "WaitlistSlotsAvailableError";
  }
}

export class InvalidWaitlistDateError extends Error {
  readonly details: Record<string, string>;
  constructor(date: unknown) {
    super("Use a calendar date in YYYY-MM-DD form.");
    this.name = "InvalidWaitlistDateError";
    this.details = { date: `Invalid date "${String(date)}": use YYYY-MM-DD.` };
  }
}

export class InvalidWaitlistNoteError extends Error {
  constructor(message = "Note must be 300 characters or less.") {
    super(message);
    this.name = "InvalidWaitlistNoteError";
  }
}

export interface WaitlistEntry {
  id: string;
  providerProfileId: string;
  clientWalletAddress: string;
  date: string;
  note: string | null;
  /** Issue #265 offer state. */
  status: "waiting" | "offered" | "claimed";
  offeredSlotId: string | null;
  /** UTC epoch seconds the offered slot starts, when offered/claimed. */
  offeredSlotStartsAt: number | null;
  offerExpiresAt: number | null;
  createdAt: number;
}

type WaitlistRow = typeof waitlistEntries.$inferSelect;

function toEntry(row: WaitlistRow, offeredSlotStartsAt: number | null = null): WaitlistEntry {
  return {
    id: row.id,
    providerProfileId: row.providerProfileId,
    clientWalletAddress: row.clientWalletAddress,
    date: row.date,
    note: row.note ?? null,
    status: row.status,
    offeredSlotId: row.offeredSlotId,
    offeredSlotStartsAt,
    offerExpiresAt: row.offerExpiresAt,
    createdAt: row.createdAt,
  };
}

function offeredSlotStartsAt(db: Db, row: WaitlistRow): number | null {
  if (!row.offeredSlotId) return null;
  const rows = db.all<{ starts_at: number }>(
    sql`SELECT starts_at FROM availability_slots WHERE id = ${row.offeredSlotId}`,
  );
  return rows[0]?.starts_at ?? null;
}

export interface JoinWaitlistInput {
  providerProfileId: string;
  clientWalletAddress: string;
  date: string;
  note?: string | null;
}

export interface JoinWaitlistDeps {
  now?: number;
}

/** Validates a date string as YYYY-MM-DD. */
function isValidWaitlistDate(date: unknown): date is string {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const [year, month, day] = date.split("-").map(Number) as [number, number, number];
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}

/** Checks if a shop has any open slots on the given date. */
async function hasOpenSlotsOnDate(db: Db, providerProfileId: string, date: string, now: number): Promise<boolean> {
  const profile = await getProviderProfileById(db, providerProfileId);
  if (!profile) {
    return false;
  }
  const dayStart = Math.floor(Date.parse(`${date}T00:00:00Z`) / 1000);
  const dayEnd = dayStart + 24 * 60 * 60;
  const openSlots = await listOpenSlotsInRange(db, providerProfileId, dayStart, dayEnd, now);
  if (profile.bufferMinutes <= 0) {
    return openSlots.length > 0;
  }
  // Same post-lock buffer filter `listOfferedSlotsInRange` applies, inlined
  // so this module never imports `availability.ts` (which imports the
  // waitlist matching below for reopened dates -- a cycle).
  const locked = db.all<{ starts_at: number }>(sql`
    SELECT s.starts_at AS starts_at
    FROM bookings b
    JOIN availability_slots s ON s.id = b.slot_id
    WHERE b.provider_profile_id = ${providerProfileId} AND b.escrow_state = 'locked'
  `);
  return openSlots.some(
    (startsAt) =>
      !locked.some((row) => {
        const sessionEnd = row.starts_at + profile.sessionLengthMinutes * 60;
        return startsAt >= sessionEnd && startsAt < sessionEnd + profile.bufferMinutes * 60;
      }),
  );
}

/**
 * Adds a client to the waitlist for a shop's date.
 * - Validates the provider exists.
 * - Checks the date is valid YYYY-MM-DD.
 * - Rejects if the date already has open slots (client should book instead).
 * - Rejects if the client already has a waitlist entry for this shop/date (idempotent).
 * - Caps note at 300 characters.
 * - Does not hold a slot or take a deposit.
 */
export async function joinWaitlist(db: Db, input: JoinWaitlistInput, deps: JoinWaitlistDeps = {}): Promise<WaitlistEntry> {
  const now = deps.now ?? Math.floor(Date.now() / 1000);

  if (!isValidWaitlistDate(input.date)) {
    throw new InvalidWaitlistDateError(input.date);
  }

  const profile = await getProviderProfileById(db, input.providerProfileId);
  if (!profile) {
    throw new ProviderNotFoundError();
  }

  // If there are open slots, the client should book instead of waitlisting.
  if (await hasOpenSlotsOnDate(db, input.providerProfileId, input.date, now)) {
    throw new WaitlistSlotsAvailableError();
  }

  // Check for existing waitlist entry (idempotent).
  const existing = await db
    .select()
    .from(waitlistEntries)
    .where(
      and(
        eq(waitlistEntries.providerProfileId, input.providerProfileId),
        eq(waitlistEntries.clientWalletAddress, input.clientWalletAddress),
        eq(waitlistEntries.date, input.date),
      ),
    )
    .limit(1);

  if (existing.length > 0) {
    throw new WaitlistEntryExistsError(existing[0]!.id);
  }

  const note = input.note?.trim();
  if (note !== undefined && note.length > 300) {
    throw new InvalidWaitlistNoteError();
  }

  const id = randomUUID();
  await db.insert(waitlistEntries).values({
    id,
    providerProfileId: input.providerProfileId,
    clientWalletAddress: input.clientWalletAddress,
    date: input.date,
    note: note ?? null,
    createdAt: now,
  });

  return {
    id,
    providerProfileId: input.providerProfileId,
    clientWalletAddress: input.clientWalletAddress,
    date: input.date,
    note: note ?? null,
    status: "waiting",
    offeredSlotId: null,
    offeredSlotStartsAt: null,
    offerExpiresAt: null,
    createdAt: now,
  };
}

/** Lists all waitlist entries for a provider's date (shop view). */
export async function listWaitlistForDate(db: Db, providerProfileId: string, date: string): Promise<WaitlistEntry[]> {
  const rows = await db
    .select()
    .from(waitlistEntries)
    .where(and(eq(waitlistEntries.providerProfileId, providerProfileId), eq(waitlistEntries.date, date)))
    .orderBy(waitlistEntries.createdAt, waitlistEntries.id);
  return rows.map((row) => toEntry(row, offeredSlotStartsAt(db, row)));
}

/** Lists a client's own waitlist entries across all providers. */
export async function listClientWaitlist(db: Db, clientWalletAddress: string): Promise<(WaitlistEntry & { providerDisplayName: string })[]> {
  const rows = await db
    .select({
      waitlist: waitlistEntries,
      providerDisplayName: providerProfiles.displayName,
    })
    .from(waitlistEntries)
    .innerJoin(providerProfiles, eq(waitlistEntries.providerProfileId, providerProfiles.id))
    .where(eq(waitlistEntries.clientWalletAddress, clientWalletAddress))
    .orderBy(waitlistEntries.createdAt, waitlistEntries.id);
  return rows.map((row) => ({
    ...toEntry(row.waitlist, offeredSlotStartsAt(db, row.waitlist)),
    providerDisplayName: row.providerDisplayName,
  }));
}
// ---------------------------------------------------------------------------
// Issue #265: matching freed slots to waiting clients.
// ---------------------------------------------------------------------------

/** How long a matched client has first claim on a freed slot before the
 * offer passes to the next waiting client (or back to general sale). */
export const WAITLIST_OFFER_WINDOW_SECONDS = 15 * 60;

export interface WaitlistOffer {
  entryId: string;
  providerProfileId: string;
  clientWalletAddress: string;
  date: string;
  slotId: string;
  slotStartsAt: number;
  offerExpiresAt: number;
}

export interface FreedSlot {
  providerProfileId: string;
  slotId: string;
  slotStartsAt: number;
  /** The client whose hold freed the slot; never immediately re-offered it. */
  excludeWalletAddress?: string;
}

interface SlotContext {
  provider_wallet_address: string;
  is_approved: number;
  suspended_at: number | null;
  bookings_paused: number;
  minimum_notice_minutes: number;
  session_length_minutes: number;
  buffer_minutes: number;
  withdrawn_at: number | null;
  starts_at: number;
  date_closed: number;
  slot_taken: number;
}

function slotContext(db: Db, providerProfileId: string, slotId: string, now: number): SlotContext | undefined {
  const rows = db.all<SlotContext>(sql`
    SELECT
      p.wallet_address AS provider_wallet_address,
      p.is_approved AS is_approved,
      p.suspended_at AS suspended_at,
      p.bookings_paused AS bookings_paused,
      p.minimum_notice_minutes AS minimum_notice_minutes,
      p.session_length_minutes AS session_length_minutes,
      p.buffer_minutes AS buffer_minutes,
      s.withdrawn_at AS withdrawn_at,
      s.starts_at AS starts_at,
      EXISTS (
        SELECT 1 FROM provider_closed_dates c
        WHERE c.provider_profile_id = p.id
          AND c.date = strftime('%Y-%m-%d', s.starts_at, 'unixepoch')
      ) AS date_closed,
      EXISTS (
        SELECT 1 FROM bookings b
        WHERE b.slot_id = s.id
          AND (
            (b.escrow_state IS NOT NULL AND b.escrow_state != 'refunded')
            OR (b.escrow_state IS NULL AND b.hold_expires_at >= ${now})
          )
      ) AS slot_taken
    FROM availability_slots s
    JOIN provider_profiles p ON p.id = s.provider_profile_id
    WHERE s.id = ${slotId} AND s.provider_profile_id = ${providerProfileId}
  `);
  return rows[0];
}

/** Why a waiting client cannot take an offer right now, or `null` when
 * they can. Skipped clients keep their place for a later slot. */
function ineligibleReason(
  db: Db,
  candidate: { client_wallet_address: string },
  providerProfileId: string,
  date: string,
  now: number,
): string | null {
  const wallet = candidate.client_wallet_address;
  const sameDay = db.all<{ n: number }>(sql`
    SELECT COUNT(*) AS n
    FROM bookings b
    JOIN availability_slots s ON s.id = b.slot_id
    WHERE b.provider_profile_id = ${providerProfileId}
      AND b.client_wallet_address = ${wallet}
      AND strftime('%Y-%m-%d', s.starts_at, 'unixepoch') = ${date}
      AND (
        (b.escrow_state IS NOT NULL AND b.escrow_state != 'refunded')
        OR (b.escrow_state IS NULL AND b.hold_expires_at >= ${now})
      )
  `);
  if ((sameDay[0]?.n ?? 0) > 0) return "already holds a slot that day";
  const pending = db.all<{ n: number }>(sql`
    SELECT COUNT(*) AS n FROM bookings
    WHERE client_wallet_address = ${wallet}
      AND escrow_state IS NULL
      AND hold_expires_at >= ${now}
  `);
  if ((pending[0]?.n ?? 0) >= MAX_PENDING_HOLDS_PER_WALLET) return "open-hold limit reached";
  return null;
}

/**
 * Offers one freed slot to the first eligible waiting client for that shop
 * and date, in join order, and records their in-app event. Returns the
 * offer, or `null` when the slot returns to general sale: nobody waiting
 * or eligible, the slot is past/withdrawn/closed/taken, inside the shop's
 * minimum notice or post-lock buffer (a claim would be refused anyway),
 * or already under a live offer. Synchronous and transactional so the
 * hold-expiry tick and the async service paths share one implementation.
 *
 * The offer window is capped so a claim can still succeed when it lands:
 * it never runs past the slot start or into the minimum-notice window.
 */
export function matchWaitlistForFreedSlotSync(db: Db, freed: FreedSlot, now: number): WaitlistOffer | null {
  return db.transaction((tx) => {
    const context = slotContext(tx as unknown as Db, freed.providerProfileId, freed.slotId, now);
    if (!context) return null;
    const slotStartsAt = context.starts_at;
    if (
      context.withdrawn_at !== null ||
      context.date_closed === 1 ||
      context.slot_taken === 1 ||
      context.is_approved !== 1 ||
      context.suspended_at !== null ||
      context.bookings_paused === 1 ||
      slotStartsAt <= now
    ) {
      return null;
    }
    const claimDeadline = Math.min(
      now + WAITLIST_OFFER_WINDOW_SECONDS,
      slotStartsAt,
      slotStartsAt - context.minimum_notice_minutes * 60,
    );
    if (claimDeadline <= now) return null;
    if (context.buffer_minutes > 0) {
      const buffered = tx.all<{ n: number }>(sql`
        SELECT COUNT(*) AS n
        FROM bookings b
        JOIN availability_slots s ON s.id = b.slot_id
        WHERE b.provider_profile_id = ${freed.providerProfileId}
          AND b.escrow_state = 'locked'
          AND ${slotStartsAt} >= s.starts_at + ${context.session_length_minutes * 60}
          AND ${slotStartsAt} < s.starts_at + ${(context.session_length_minutes + context.buffer_minutes) * 60}
      `);
      if ((buffered[0]?.n ?? 0) > 0) return null;
    }

    // A live offer on this slot already reserves it; a lapsed one is
    // retired here so the slot passes on even between expiry ticks.
    const existing = tx.all<{ id: string; offer_expires_at: number | null }>(sql`
      SELECT id, offer_expires_at FROM waitlist_entries
      WHERE offered_slot_id = ${freed.slotId} AND status = 'offered'
    `);
    for (const offer of existing) {
      if (offer.offer_expires_at !== null && offer.offer_expires_at > now) {
        return null;
      }
      tx.run(sql`
        UPDATE waitlist_entries
        SET status = 'waiting', offered_slot_id = NULL, offer_expires_at = NULL,
            last_offered_slot_id = ${freed.slotId}
        WHERE id = ${offer.id}
      `);
    }

    const date = utcDateFor(slotStartsAt);
    const candidates = tx.all<{ id: string; client_wallet_address: string }>(sql`
      SELECT id, client_wallet_address FROM waitlist_entries
      WHERE provider_profile_id = ${freed.providerProfileId}
        AND date = ${date}
        AND status = 'waiting'
        AND (last_offered_slot_id IS NULL OR last_offered_slot_id != ${freed.slotId})
      ORDER BY created_at ASC, id ASC
    `);
    for (const candidate of candidates) {
      if (candidate.client_wallet_address === freed.excludeWalletAddress) continue;
      if (candidate.client_wallet_address === context.provider_wallet_address) continue;
      if (ineligibleReason(tx as unknown as Db, candidate, freed.providerProfileId, date, now) !== null) {
        continue;
      }
      const updated = tx.run(sql`
        UPDATE waitlist_entries
        SET status = 'offered', offered_slot_id = ${freed.slotId}, offer_expires_at = ${claimDeadline}
        WHERE id = ${candidate.id} AND status = 'waiting'
      `);
      if (updated.changes === 0) continue;
      tx.insert(waitlistEvents)
        .values({
          id: randomUUID(),
          walletAddress: candidate.client_wallet_address,
          providerProfileId: freed.providerProfileId,
          slotId: freed.slotId,
          slotStartsAt,
          date,
          type: "waitlist-offer",
          offerExpiresAt: claimDeadline,
          createdAt: now,
        })
        .run();
      return {
        entryId: candidate.id,
        providerProfileId: freed.providerProfileId,
        clientWalletAddress: candidate.client_wallet_address,
        date,
        slotId: freed.slotId,
        slotStartsAt,
        offerExpiresAt: claimDeadline,
      };
    }
    return null;
  });
}

/**
 * Retires every lapsed offer and passes each still-bookable slot to the
 * next waiting client. Called from the hold-expiry tick (and lazily from
 * `holdSlot`, so an offer expiring while its client completes the hold is
 * decided by the clock, not by tick timing). Returns the new offers made.
 */
export function expireWaitlistOffersSync(db: Db, now: number): WaitlistOffer[] {
  const lapsed = db.all<{ provider_profile_id: string; offered_slot_id: string; slot_starts_at: number }>(sql`
    SELECT w.provider_profile_id AS provider_profile_id,
           w.offered_slot_id AS offered_slot_id,
           s.starts_at AS slot_starts_at
    FROM waitlist_entries w
    JOIN availability_slots s ON s.id = w.offered_slot_id
    WHERE w.status = 'offered' AND w.offer_expires_at <= ${now}
  `);
  const offers: WaitlistOffer[] = [];
  for (const row of lapsed) {
    const offer = matchWaitlistForFreedSlotSync(
      db,
      { providerProfileId: row.provider_profile_id, slotId: row.offered_slot_id, slotStartsAt: row.slot_starts_at },
      now,
    );
    if (offer) offers.push(offer);
  }
  return offers;
}

/** The live offer reserving `slotId`, if any (after retiring lapsed ones
 * for that slot through the matching pass). */
export function liveWaitlistOfferForSlotSync(
  db: Db,
  providerProfileId: string,
  slotId: string,
  slotStartsAt: number,
  now: number,
): { entryId: string; clientWalletAddress: string; offerExpiresAt: number } | null {
  expireWaitlistOffersSync(db, now);
  const rows = db.all<{ id: string; client_wallet_address: string; offer_expires_at: number }>(sql`
    SELECT id, client_wallet_address, offer_expires_at FROM waitlist_entries
    WHERE provider_profile_id = ${providerProfileId}
      AND offered_slot_id = ${slotId}
      AND status = 'offered'
      AND offer_expires_at > ${now}
    LIMIT 1
  `);
  void slotStartsAt;
  const row = rows[0];
  return row
    ? { entryId: row.id, clientWalletAddress: row.client_wallet_address, offerExpiresAt: row.offer_expires_at }
    : null;
}

/** Marks the caller's offer on `slotId` claimed once they actually hold
 * it. A no-op when they had no offer (a general-sale hold). */
export function claimWaitlistOfferSync(db: Db, slotId: string, clientWalletAddress: string): boolean {
  const result = db.run(sql`
    UPDATE waitlist_entries
    SET status = 'claimed', offer_expires_at = NULL
    WHERE offered_slot_id = ${slotId}
      AND client_wallet_address = ${clientWalletAddress}
      AND status = 'offered'
  `);
  return result.changes > 0;
}

/**
 * Leaves a waitlist: removes the client's entry for the shop (one date,
 * or every date when `date` is omitted). Leaving while holding a live
 * offer passes that slot to the next waiting client at once. Returns how
 * many entries were removed.
 */
export async function leaveWaitlist(
  db: Db,
  providerProfileId: string,
  clientWalletAddress: string,
  date?: string,
  now: number = Math.floor(Date.now() / 1000),
): Promise<number> {
  const rows = db.all<{ id: string; status: string; offered_slot_id: string | null; slot_starts_at: number | null }>(sql`
    SELECT w.id AS id, w.status AS status, w.offered_slot_id AS offered_slot_id,
           s.starts_at AS slot_starts_at
    FROM waitlist_entries w
    LEFT JOIN availability_slots s ON s.id = w.offered_slot_id
    WHERE w.provider_profile_id = ${providerProfileId}
      AND w.client_wallet_address = ${clientWalletAddress}
      ${date === undefined ? sql`` : sql`AND w.date = ${date}`}
  `);
  let removed = 0;
  for (const row of rows) {
    const result = db.run(sql`DELETE FROM waitlist_entries WHERE id = ${row.id}`);
    removed += result.changes;
    if (row.status === "offered" && row.offered_slot_id && row.slot_starts_at !== null) {
      matchWaitlistForFreedSlotSync(
        db,
        {
          providerProfileId,
          slotId: row.offered_slot_id,
          slotStartsAt: row.slot_starts_at,
          excludeWalletAddress: clientWalletAddress,
        },
        now,
      );
    }
  }
  return removed;
}

/** Every waitlist entry for a shop, grouped by date by the caller -- the
 * shop panel's per-date view (`listWaitlistForDate` is the single-date
 * form). Includes offer state so the panel can show who was matched. */
export async function listWaitlistForProvider(db: Db, providerProfileId: string): Promise<WaitlistEntry[]> {
  const rows = await db
    .select()
    .from(waitlistEntries)
    .where(eq(waitlistEntries.providerProfileId, providerProfileId))
    .orderBy(waitlistEntries.date, waitlistEntries.createdAt, waitlistEntries.id);
  return rows.map((row) => toEntry(row, offeredSlotStartsAt(db, row)));
}

/** Matches the waitlist for the slot a booking just freed (a refunded /
 * cancelled locked booking observed by the reconciler or event worker).
 * The booking's own client is never re-offered the slot they gave up. */
export function matchWaitlistForBookingSlotSync(
  db: Db,
  bookingId: string,
  now: number = Math.floor(Date.now() / 1000),
): WaitlistOffer | null {
  const rows = db.all<{
    provider_profile_id: string;
    client_wallet_address: string;
    slot_id: string | null;
    slot_starts_at: number | null;
  }>(sql`
    SELECT b.provider_profile_id AS provider_profile_id,
           b.client_wallet_address AS client_wallet_address,
           b.slot_id AS slot_id,
           s.starts_at AS slot_starts_at
    FROM bookings b
    LEFT JOIN availability_slots s ON s.id = b.slot_id
    WHERE b.id = ${bookingId}
  `);
  const row = rows[0];
  if (!row || !row.slot_id || row.slot_starts_at === null) return null;
  return matchWaitlistForFreedSlotSync(
    db,
    {
      providerProfileId: row.provider_profile_id,
      slotId: row.slot_id,
      slotStartsAt: row.slot_starts_at,
      excludeWalletAddress: row.client_wallet_address,
    },
    now,
  );
}
