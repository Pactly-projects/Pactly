/**
 * Issue #266: scheduled purge of expired auth rows and retention clearing
 * of booking personal data.
 *
 * Auth rows (`used_challenge_nonces`, `webauthn_challenges`,
 * `anchor_jwts`) are deleted once past expiry plus a safety margin. The
 * nonce margin is floored at the challenge acceptance window
 * (`CHALLENGE_TIMEOUT_SECONDS` + the SDK's grace period, from
 * `../auth/challenge.ts`): a nonce is never removed while the challenge it
 * protects could still be accepted, so replay protection is unaffected --
 * by the time a nonce is purgeable, replaying its challenge is refused as
 * expired before the nonce is even consulted. As a clock-jump guard a row
 * must also be old by its own write timestamp where one exists
 * (`used_at` / `updated_at`), not only by its expiry.
 *
 * Booking personal data is cleared per field, a configurable number of
 * days after the booking reaches a final state (terminal escrow state,
 * declined, hold released, or a lapsed hold with nothing submitted).
 * Bookings in dispute, or with an unresolved anomaly, are exempt until
 * they close. Clearing goes through the same
 * `clearBookingPersonalDataSync` the client-requested erasure uses, so
 * the two can never drift; encrypted fields clear to `null`.
 *
 * Deletion and clearing run in bounded batches, each batch its own
 * statement/transaction, so a large backlog never holds one long write
 * lock and an interrupted run resumes by simply running again (every
 * predicate is idempotent). Each run writes one `purge_summaries` row per
 * table -- table, rows affected, cutoff, never a removed value. A dry run
 * reports the same numbers and writes nothing at all.
 *
 * The clock is injected (`nowMs`) so tests never wait on real time.
 */
import { randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";

import { CHALLENGE_ACCEPTANCE_GRACE_SECONDS, CHALLENGE_TIMEOUT_SECONDS } from "../auth/challenge.js";
import { config } from "../config.js";
import type { Db } from "../db/client.js";
import {
  BOOKING_PERSONAL_DATA_FIELDS,
  clearBookingPersonalDataSync,
  intakeAnswersHaveAnswers,
  type BookingPersonalDataField,
} from "../db/bookings.js";

export interface RetentionPolicyDays {
  clientEmail: number;
  bookingNote: number;
  lateNote: number;
  intakeAnswers: number;
  bankDetails: number;
}

export interface PurgeOptions {
  /** Injected clock, epoch milliseconds. Default: real now. */
  nowMs?: number;
  /** Report what would be removed; write nothing (not even summaries). */
  dryRun?: boolean;
  /** Rows per batch. Default 500. */
  batchSize?: number;
  /** Safety margin past expiry for auth rows, milliseconds. Default from
   * config (`PACTLY_PURGE_SAFETY_MARGIN_HOURS`, 24h). The nonce floor
   * applies whatever this says. */
  safetyMarginMs?: number;
  /** Per-field retention days. Default from config. */
  retentionDays?: Partial<RetentionPolicyDays>;
}

export interface PurgeSummaryEntry {
  table: string;
  rowsAffected: number;
  /** Epoch milliseconds: rows at or before this were eligible. */
  cutoffAt: number;
}

export interface PurgeResult {
  dryRun: boolean;
  runAt: number;
  summaries: PurgeSummaryEntry[];
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** The shortest time a redeemed nonce may be kept past its challenge's
 * expiry: the full window in which that challenge could still be
 * accepted (its own timeout plus the SDK grace period). */
export const NONCE_MINIMUM_RETENTION_MS =
  (CHALLENGE_TIMEOUT_SECONDS + CHALLENGE_ACCEPTANCE_GRACE_SECONDS) * 1000;

interface AuthTable {
  table: string;
  pk: string;
  /** Extra old-enough guard on the row's own write timestamp, if any. */
  writtenAtColumn?: string;
  minimumMarginMs?: number;
}

const AUTH_TABLES: readonly AuthTable[] = [
  {
    table: "used_challenge_nonces",
    pk: "nonce",
    writtenAtColumn: "used_at",
    minimumMarginMs: NONCE_MINIMUM_RETENTION_MS,
  },
  { table: "webauthn_challenges", pk: "id" },
  { table: "anchor_jwts", pk: "wallet_address", writtenAtColumn: "updated_at" },
];

function countAuthRows(db: Db, auth: AuthTable, cutoffMs: number): number {
  const writtenGuard = auth.writtenAtColumn
    ? sql`AND ${sql.raw(auth.writtenAtColumn)} <= ${cutoffMs}`
    : sql``;
  const rows = db.all<{ n: number }>(sql`
    SELECT COUNT(*) AS n FROM ${sql.raw(auth.table)}
    WHERE expires_at <= ${cutoffMs} ${writtenGuard}
  `);
  return rows[0]?.n ?? 0;
}

function purgeAuthTable(db: Db, auth: AuthTable, cutoffMs: number, batchSize: number, dryRun: boolean): number {
  if (dryRun) return countAuthRows(db, auth, cutoffMs);
  const writtenGuard = auth.writtenAtColumn
    ? sql`AND ${sql.raw(auth.writtenAtColumn)} <= ${cutoffMs}`
    : sql``;
  let removed = 0;
  for (;;) {
    // Bounded batches: each DELETE is its own statement, so the write
    // lock is released between batches and an interrupted run resumes
    // where the predicate left off.
    const result = db.run(sql`
      DELETE FROM ${sql.raw(auth.table)}
      WHERE ${sql.raw(auth.pk)} IN (
        SELECT ${sql.raw(auth.pk)} FROM ${sql.raw(auth.table)}
        WHERE expires_at <= ${cutoffMs} ${writtenGuard}
        LIMIT ${batchSize}
      )
    `);
    removed += result.changes;
    if (result.changes < batchSize) break;
  }
  return removed;
}

/**
 * When a booking reached a final state, epoch seconds, or `null` while it
 * has not: terminal escrow (`final_state_at`, falling back to the slot
 * start for rows final before that column existed), declined, hold
 * released, or a lapsed hold with no submitted deploy/fund (the same
 * in-flight exception hold expiry uses -- that booking's outcome is not
 * known, so it is not final).
 */
const FINAL_STATE_AT_SQL = sql`
  CASE
    WHEN b.escrow_state IN ('released', 'refunded')
      THEN COALESCE(b.final_state_at, s.starts_at, b.cancel_deadline)
    WHEN b.declined_at IS NOT NULL THEN b.declined_at
    WHEN b.hold_released_at IS NOT NULL THEN b.hold_released_at
    WHEN b.escrow_state IS NULL
      AND b.hold_expires_at IS NOT NULL
      AND b.deploy_submitted_at IS NULL
      AND b.fund_submitted_at IS NULL
      THEN b.hold_expires_at
    ELSE NULL
  END
`;

/** Dispute / unresolved-anomaly exemption: an open dispute (state, or an
 * opening not withdrawn on a non-terminal booking), or an anomaly row on a
 * booking that has not reached a terminal state. A terminal booking's
 * historical anomaly rows are superseded by its final state -- there is
 * no "anomaly resolved" marker to wait for. */
const EXEMPT_SQL = sql`
  (
    b.escrow_state = 'disputed'
    OR EXISTS (
      SELECT 1 FROM escrow_dispute_openings d
      WHERE d.booking_id = b.id AND d.withdrawn_at IS NULL
        AND (b.escrow_state IS NULL OR b.escrow_state NOT IN ('released', 'refunded'))
    )
    OR (
      (b.escrow_state IS NULL OR b.escrow_state NOT IN ('released', 'refunded'))
      AND (
        EXISTS (SELECT 1 FROM processed_events p WHERE p.booking_id = b.id AND p.is_anomaly = 1)
        OR EXISTS (SELECT 1 FROM escrow_processed_events e WHERE e.booking_id = b.id AND e.is_anomaly = 1)
      )
    )
  )
`;

const FIELD_HAS_VALUE_SQL: Record<BookingPersonalDataField, ReturnType<typeof sql>> = {
  clientEmail: sql`(b.client_email IS NOT NULL OR b.client_email_hash IS NOT NULL)`,
  bookingNote: sql`b.note IS NOT NULL`,
  lateNote: sql`b.late_note IS NOT NULL`,
  bankDetails: sql`b.anchor_deposit_bank_details IS NOT NULL`,
  // Answers are blanked in place; the coarse SQL filter is refined in JS
  // so a booking whose answers are already blank is never re-counted.
  intakeAnswers: sql`b.intake_answers NOT IN ('[]', '')`,
};

interface RetentionCandidate {
  id: string;
  intake_answers: string;
}

function retentionCandidates(
  db: Db,
  field: BookingPersonalDataField,
  cutoffSeconds: number,
  limit: number,
  afterId: string | undefined,
): RetentionCandidate[] {
  const cursor = afterId === undefined ? sql`` : sql`AND b.id > ${afterId}`;
  return db.all<RetentionCandidate>(sql`
    SELECT b.id AS id, b.intake_answers AS intake_answers
    FROM bookings b
    LEFT JOIN availability_slots s ON s.id = b.slot_id
    WHERE ${FIELD_HAS_VALUE_SQL[field]}
      AND (${FINAL_STATE_AT_SQL}) IS NOT NULL
      AND (${FINAL_STATE_AT_SQL}) <= ${cutoffSeconds}
      AND NOT ${EXEMPT_SQL}
      ${cursor}
    ORDER BY b.id
    LIMIT ${limit}
  `);
}

function purgeBookingField(
  db: Db,
  field: BookingPersonalDataField,
  cutoffSeconds: number,
  batchSize: number,
  dryRun: boolean,
): number {
  let cleared = 0;
  // Page by id through the whole backlog: clearing removes a row from the
  // predicate, but already-blank intake answers stay in the coarse SQL
  // filter, so a cursor is what guarantees progress past them. Each page
  // is cleared in its own transaction (bounded write lock, resumable).
  let afterId: string | undefined;
  for (;;) {
    const candidates = retentionCandidates(db, field, cutoffSeconds, batchSize, afterId);
    if (candidates.length === 0) break;
    afterId = candidates[candidates.length - 1]!.id;
    const eligible =
      field === "intakeAnswers"
        ? candidates.filter((row) => intakeAnswersHaveAnswers(row.intake_answers))
        : candidates;
    if (!dryRun && eligible.length > 0) {
      db.transaction((tx) => {
        for (const row of eligible) {
          clearBookingPersonalDataSync(tx, row.id, [field]);
        }
      });
    }
    cleared += eligible.length;
    if (candidates.length < batchSize) break;
  }
  return cleared;
}

/** Runs one purge: auth rows past expiry plus margin, then per-field
 * booking retention. Writes one summary row per table (never on dry run). */
export function runPurge(db: Db, options: PurgeOptions = {}): PurgeResult {
  const nowMs = options.nowMs ?? Date.now();
  const dryRun = options.dryRun ?? false;
  const batchSize = Math.max(1, options.batchSize ?? 500);
  const safetyMarginMs = options.safetyMarginMs ?? config.purgeSafetyMarginHours * 60 * 60 * 1000;
  const retentionDays: RetentionPolicyDays = { ...config.retentionDays, ...options.retentionDays };
  const summaries: PurgeSummaryEntry[] = [];

  for (const auth of AUTH_TABLES) {
    const marginMs = Math.max(safetyMarginMs, auth.minimumMarginMs ?? 0);
    const cutoffAt = nowMs - marginMs;
    const rowsAffected = purgeAuthTable(db, auth, cutoffAt, batchSize, dryRun);
    summaries.push({ table: auth.table, rowsAffected, cutoffAt });
  }

  for (const field of BOOKING_PERSONAL_DATA_FIELDS) {
    const cutoffAt = nowMs - retentionDays[field] * DAY_MS;
    const rowsAffected = purgeBookingField(db, field, Math.floor(cutoffAt / 1000), batchSize, dryRun);
    summaries.push({ table: `bookings.${field}`, rowsAffected, cutoffAt });
  }

  if (!dryRun) {
    db.transaction((tx) => {
      for (const summary of summaries) {
        tx.run(sql`
          INSERT INTO purge_summaries (id, run_at, table_name, rows_affected, cutoff_at)
          VALUES (${randomUUID()}, ${nowMs}, ${summary.table}, ${summary.rowsAffected}, ${summary.cutoffAt})
        `);
      }
    });
  }

  return { dryRun, runAt: nowMs, summaries };
}

export class BookingPersonalDataExemptError extends Error {
  constructor(message = "This booking is in dispute, so its personal data cannot be erased yet.") {
    super(message);
    this.name = "BookingPersonalDataExemptError";
  }
}

/**
 * Client-requested erasure: clears every personal-data field on the
 * client's own booking through the same implementation the scheduled
 * retention uses. Refuses while the booking is dispute/anomaly-exempt
 * (the data may still be needed to resolve it); returns `false` when the
 * booking does not exist or is not the caller's.
 */
export function eraseBookingPersonalData(db: Db, bookingId: string, clientWalletAddress: string): boolean {
  const rows = db.all<{ client_wallet_address: string; exempt: number }>(sql`
    SELECT b.client_wallet_address AS client_wallet_address,
           CASE WHEN ${EXEMPT_SQL} THEN 1 ELSE 0 END AS exempt
    FROM bookings b
    WHERE b.id = ${bookingId}
  `);
  const row = rows[0];
  if (!row || row.client_wallet_address !== clientWalletAddress) {
    return false;
  }
  if (row.exempt === 1) {
    throw new BookingPersonalDataExemptError();
  }
  db.transaction((tx) => {
    clearBookingPersonalDataSync(tx, bookingId, BOOKING_PERSONAL_DATA_FIELDS);
  });
  return true;
}
