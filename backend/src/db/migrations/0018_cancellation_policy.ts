/**
 * Issue #349: freeze a tiered cancellation policy on every shop profile and
 * booking. Existing profiles get the one-tier policy that matches their
 * current cancellation window. Existing bookings get the one-tier policy
 * derived from their own stored deadline and appointment start (not from
 * the shop's current window, which may have changed since the hold).
 */
import type { Database } from "better-sqlite3";

import type { Migration } from "./index.js";
import { hasColumn, selfHealBaseline } from "./baseline.js";
import { policyFromCancellationWindow, serializeCancellationPolicy } from "../../services/cancellationPolicy.js";

export const migration: Migration = {
  version: 18,
  up(sqlite: Database): void {
    selfHealBaseline(sqlite);

    if (!hasColumn(sqlite, "provider_profiles", "cancellation_policy")) {
      sqlite.exec("ALTER TABLE provider_profiles ADD COLUMN cancellation_policy TEXT");
    }
    if (!hasColumn(sqlite, "bookings", "cancellation_policy")) {
      sqlite.exec("ALTER TABLE bookings ADD COLUMN cancellation_policy TEXT");
    }

    const profiles = sqlite
      .prepare("SELECT id, cancellation_window_hours FROM provider_profiles WHERE cancellation_policy IS NULL")
      .all() as Array<{ id: string; cancellation_window_hours: number }>;
    const updateProfile = sqlite.prepare("UPDATE provider_profiles SET cancellation_policy = ? WHERE id = ?");
    for (const profile of profiles) {
      updateProfile.run(serializeCancellationPolicy(policyFromCancellationWindow(profile.cancellation_window_hours)), profile.id);
    }

    const bookings = sqlite
      .prepare(
        `SELECT b.id, b.cancel_deadline, s.starts_at AS slot_starts_at,
                p.cancellation_window_hours AS profile_window
         FROM bookings b
         LEFT JOIN availability_slots s ON s.id = b.slot_id
         LEFT JOIN provider_profiles p ON p.id = b.provider_profile_id
         WHERE b.cancellation_policy IS NULL`,
      )
      .all() as Array<{
        id: string;
        cancel_deadline: number;
        slot_starts_at: number | null;
        profile_window: number | null;
      }>;
    const updateBooking = sqlite.prepare("UPDATE bookings SET cancellation_policy = ? WHERE id = ?");
    for (const booking of bookings) {
      const windowHours =
        booking.slot_starts_at !== null
          ? Math.max(0, Math.round((booking.slot_starts_at - booking.cancel_deadline) / 3600))
          : (booking.profile_window ?? 0);
      updateBooking.run(serializeCancellationPolicy(policyFromCancellationWindow(windowHours)), booking.id);
    }
  },
};
