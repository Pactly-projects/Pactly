/**
 * Migration version 7: schema for issues #265 (waitlist offers), #266
 * (purge/retention summaries) and #267 (field encryption email hash).
 *
 * These objects were originally added to the pre-versioning
 * `backend/src/db/migrations.ts` in PR #344; when `main` gained the
 * versioned framework (issue #260, PR #389) they moved here unchanged,
 * per `docs/migrations.md` (add a numbered migration, never edit the
 * baseline). It was originally numbered 2 on the PR branch, renumbered
 * to 5 when `main` landed migrations 2-4 (chain-event anomalies,
 * conflict-warning pairs, review replies/reports) ahead of it, and
 * renumbered again to 6 when `main` landed migration 5 (staff members,
 * issue #359) ahead of it, and to 7 when `main` landed migration 6
 * (swap path, issue #257) ahead of it. All DDL
 * is idempotent, so a database created by the PR
 * branch before versioning -- which already has these tables, columns
 * and indexes but no `schema_version` stamp -- passes through as a no-op.
 */

import type { Database } from "better-sqlite3";

import type { Migration } from "./index.js";
import { hasColumn, selfHealBaseline } from "./baseline.js";

export const migration: Migration = {
  version: 7,
  up(sqlite: Database): void {
    // A database stamped at version 1 may still be missing baseline
    // tables (e.g. restored from an older backup); the baseline
    // self-heal is idempotent and ensures `bookings`/`waitlist_entries`
    // exist before the ALTERs below. `runMigrations` also self-heals
    // after all steps, but that runs too late for this step.
    selfHealBaseline(sqlite);

    // Issue #266: purge run summaries (table, rows, cutoff -- never values).
    sqlite.exec(`CREATE TABLE IF NOT EXISTS purge_summaries (
      id TEXT PRIMARY KEY,
      run_at INTEGER NOT NULL,
      table_name TEXT NOT NULL,
      rows_affected INTEGER NOT NULL,
      cutoff_at INTEGER NOT NULL
    )`);
    // Issue #265: in-app waitlist offer events (no booking exists yet).
    sqlite.exec(`CREATE TABLE IF NOT EXISTS waitlist_events (
      id TEXT PRIMARY KEY,
      wallet_address TEXT NOT NULL,
      provider_profile_id TEXT NOT NULL REFERENCES provider_profiles(id),
      slot_id TEXT REFERENCES availability_slots(id),
      slot_starts_at INTEGER NOT NULL,
      date TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'waitlist-offer',
      offer_expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    )`);

    // Issue #267: keyed hash of the (now encrypted) client email.
    if (!hasColumn(sqlite, "bookings", "client_email_hash")) {
      sqlite.exec(`ALTER TABLE bookings ADD COLUMN client_email_hash TEXT`);
    }
    // Issue #265: when a signed fund transaction was relayed.
    if (!hasColumn(sqlite, "bookings", "fund_submitted_at")) {
      sqlite.exec(`ALTER TABLE bookings ADD COLUMN fund_submitted_at INTEGER`);
    }
    // Issue #266: when the booking reached a final escrow state.
    if (!hasColumn(sqlite, "bookings", "final_state_at")) {
      sqlite.exec(`ALTER TABLE bookings ADD COLUMN final_state_at INTEGER`);
    }
    // Issue #265: waitlist offer state. Existing entries are simply waiting.
    if (!hasColumn(sqlite, "waitlist_entries", "status")) {
      sqlite.exec(`ALTER TABLE waitlist_entries ADD COLUMN status TEXT NOT NULL DEFAULT 'waiting'`);
    }
    if (!hasColumn(sqlite, "waitlist_entries", "offered_slot_id")) {
      sqlite.exec(`ALTER TABLE waitlist_entries ADD COLUMN offered_slot_id TEXT REFERENCES availability_slots(id)`);
    }
    if (!hasColumn(sqlite, "waitlist_entries", "offer_expires_at")) {
      sqlite.exec(`ALTER TABLE waitlist_entries ADD COLUMN offer_expires_at INTEGER`);
    }
    if (!hasColumn(sqlite, "waitlist_entries", "last_offered_slot_id")) {
      sqlite.exec(`ALTER TABLE waitlist_entries ADD COLUMN last_offered_slot_id TEXT`);
    }

    // Issue #267: lookups by the keyed hash of the encrypted client email.
    sqlite.exec(`CREATE INDEX IF NOT EXISTS idx_bookings_client_email_hash ON bookings(client_email_hash)`);
    // Issue #265: the open offer on a freed slot, and a wallet's waitlist events.
    sqlite.exec(
      `CREATE INDEX IF NOT EXISTS idx_waitlist_offered_slot ON waitlist_entries(offered_slot_id, status)`,
    );
    sqlite.exec(
      `CREATE INDEX IF NOT EXISTS idx_waitlist_events_wallet ON waitlist_events(wallet_address, created_at)`,
    );
  },
};
