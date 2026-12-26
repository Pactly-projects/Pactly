/**
 * Issue #347: weekly booking series. One `booking_series` row stores the
 * client, shop, weekly rule and state; each occurrence remains an ordinary
 * `bookings` row linked by `bookings.series_id`.
 */
import type { Database } from "better-sqlite3";

import type { Migration } from "./index.js";
import { hasColumn } from "./baseline.js";

export const migration: Migration = {
  version: 12,
  up(sqlite: Database): void {
    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS booking_series (
        id TEXT PRIMARY KEY,
        provider_profile_id TEXT NOT NULL REFERENCES provider_profiles(id),
        client_wallet_address TEXT NOT NULL,
        client_email TEXT,
        timezone TEXT NOT NULL,
        interval_weeks INTEGER NOT NULL DEFAULT 1,
        occurrence_count INTEGER NOT NULL,
        first_starts_at INTEGER NOT NULL,
        state TEXT NOT NULL DEFAULT 'held',
        hold_expires_at INTEGER NOT NULL,
        created_at INTEGER NOT NULL
      )
    `);
    if (!hasColumn(sqlite, "bookings", "series_id")) {
      sqlite.exec("ALTER TABLE bookings ADD COLUMN series_id TEXT REFERENCES booking_series(id)");
    }
  },
};
