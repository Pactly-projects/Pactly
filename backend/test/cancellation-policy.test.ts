/**
 * Issue #349: tiered cancellation policy -- boundaries, rounding, validation,
 * and migration of pre-change profiles/bookings with identical outcomes.
 */
import "./testConfigEnv.js";
import { test } from "node:test";
import assert from "node:assert/strict";

import { runMigrations } from "../src/db/migrations.js";
import {
  CANCELLATION_BASIS_POINTS,
  computeCancellationAmounts,
  computeReasonAmounts,
  policyFromCancellationWindow,
  refundBpsAt,
  validateCancellationPolicy,
  type CancellationPolicy,
} from "../src/services/cancellationPolicy.js";
import { computeSuggestedOutcome } from "../src/services/disputePolicy.js";
import { closeDatabase, openTestDatabase, seedBooking, seedProviderProfile } from "./helpers.js";

const HOUR = 3600;
const APPOINTMENT = 1_800_000_000;

function tieredPolicy(): CancellationPolicy {
  return {
    tiers: [
      { hoursBefore: 48, refundBps: 10000 },
      { hoursBefore: 12, refundBps: 5000 },
      { hoursBefore: 0, refundBps: 0 },
    ],
    providerCancelRefundBps: 10000,
    clientNoShowRefundBps: 0,
    providerNoShowRefundBps: 10000,
  };
}

test("tiered policy: boundaries and exact shares", () => {
  const policy = tieredPolicy();
  const cases: Array<{ label: string; cancelAt: number; expectedBps: number; client: string; provider: string }> = [
    { label: "two days before", cancelAt: APPOINTMENT - 100 * HOUR, expectedBps: 10000, client: "1000", provider: "0" },
    { label: "exactly 48 hours before", cancelAt: APPOINTMENT - 48 * HOUR, expectedBps: 10000, client: "1000", provider: "0" },
    { label: "one second under 48 hours", cancelAt: APPOINTMENT - 48 * HOUR + 1, expectedBps: 5000, client: "500", provider: "500" },
    { label: "exactly 12 hours before", cancelAt: APPOINTMENT - 12 * HOUR, expectedBps: 5000, client: "500", provider: "500" },
    { label: "one second under 12 hours", cancelAt: APPOINTMENT - 12 * HOUR + 1, expectedBps: 0, client: "0", provider: "1000" },
    { label: "at the appointment", cancelAt: APPOINTMENT, expectedBps: 0, client: "0", provider: "1000" },
    { label: "after the appointment", cancelAt: APPOINTMENT + 1, expectedBps: 0, client: "0", provider: "1000" },
  ];
  for (const row of cases) {
    const result = computeCancellationAmounts(policy, APPOINTMENT, "1000", row.cancelAt);
    assert.equal(result.refundBps, row.expectedBps, row.label);
    assert.equal(result.clientAmount, row.client, row.label);
    assert.equal(result.providerAmount, row.provider, row.label);
  }
});

test("rounding: the client share rounds down and the provider gets the remainder at one stroop", () => {
  const policy: CancellationPolicy = {
    tiers: [{ hoursBefore: 24, refundBps: 3333 }],
    providerCancelRefundBps: 10000,
    clientNoShowRefundBps: 0,
    providerNoShowRefundBps: 10000,
  };
  const result = computeCancellationAmounts(policy, APPOINTMENT, "1", APPOINTMENT - 24 * HOUR);
  assert.equal(result.refundBps, 3333);
  assert.equal(result.clientAmount, "0", "floor(1 * 3333 / 10000) is 0");
  assert.equal(result.providerAmount, "1", "the provider receives the remainder");
  const big = computeCancellationAmounts(policy, APPOINTMENT, "1001", APPOINTMENT - 24 * HOUR);
  assert.equal(big.clientAmount, "333", "floor(1001 * 3333 / 10000) = 333");
  assert.equal(big.providerAmount, "668");
  assert.equal(BigInt(big.clientAmount) + BigInt(big.providerAmount), 1001n);
});

test("provider cancellation and no-shows use the policy's fixed shares", () => {
  const policy = tieredPolicy();
  assert.equal(computeSuggestedOutcome("provider-cancel", { cancelDeadline: APPOINTMENT - 48 * HOUR, cancellationPolicy: JSON.stringify(policy) }, APPOINTMENT), "refund-client");
  assert.equal(computeSuggestedOutcome("provider-no-show", { cancelDeadline: APPOINTMENT - 48 * HOUR, cancellationPolicy: JSON.stringify(policy) }, APPOINTMENT), "refund-client");
  assert.equal(computeSuggestedOutcome("client-no-show", { cancelDeadline: APPOINTMENT - 48 * HOUR, cancellationPolicy: JSON.stringify(policy) }, APPOINTMENT), "pay-provider");
  assert.equal(computeSuggestedOutcome("disagreement", { cancelDeadline: APPOINTMENT - 48 * HOUR, cancellationPolicy: JSON.stringify(policy) }, APPOINTMENT), undefined);
  const split = computeReasonAmounts(policy, "client-cancel", APPOINTMENT, "1000", APPOINTMENT - 24 * HOUR);
  assert.deepEqual(split, { clientAmount: "500", providerAmount: "500", refundBps: 5000, tierHoursBefore: 12 });
  assert.equal(computeSuggestedOutcome("client-cancel", { cancelDeadline: APPOINTMENT - 48 * HOUR, cancellationPolicy: JSON.stringify(policy) }, APPOINTMENT - 24 * HOUR), "split");
});

test("validation refuses overlapping, unordered, too many, and out-of-range tiers", () => {
  assert.deepEqual(validateCancellationPolicy(tieredPolicy()), []);
  assert.match(validateCancellationPolicy({ tiers: [{ hoursBefore: 12, refundBps: 10000 }, { hoursBefore: 48, refundBps: 0 }] }).join(" "), /ordered/i);
  assert.match(validateCancellationPolicy({ tiers: [{ hoursBefore: 24, refundBps: 10000 }, { hoursBefore: 24, refundBps: 5000 }] }).join(" "), /overlap|repeat/i);
  assert.match(validateCancellationPolicy({ tiers: [{ hoursBefore: 24, refundBps: 10001 }] }).join(" "), /basis points/i);
  assert.match(validateCancellationPolicy({ tiers: [{ hoursBefore: -1, refundBps: 0 }] }).join(" "), /hours before/i);
  assert.match(validateCancellationPolicy({ tiers: Array.from({ length: 6 }, (_, i) => ({ hoursBefore: 60 - i, refundBps: 10000 })) }).join(" "), /between 1 and 5/i);
  assert.match(validateCancellationPolicy({ tiers: [] }).join(" "), /between 1 and 5/i);
});

test("single window maps to a one-tier policy with the same boundary", () => {
  const policy = policyFromCancellationWindow(24);
  assert.deepEqual(policy.tiers, [{ hoursBefore: 24, refundBps: CANCELLATION_BASIS_POINTS }]);
  assert.equal(refundBpsAt(policy, APPOINTMENT, APPOINTMENT - 24 * HOUR).refundBps, 10000);
  assert.equal(refundBpsAt(policy, APPOINTMENT, APPOINTMENT - 24 * HOUR + 1).refundBps, 0);
});

test("migration backfills every profile and booking with identical suggested outcomes", async () => {
  const result = openTestDatabase();
  try {
    const windows = [0, 6, 24, 48, 720];
    const seeded: Array<{ providerId: string; bookingId: string; cancelDeadline: number }> = [];
    for (const windowHours of windows) {
      const providerId = await seedProviderProfile(result, { cancellationWindowHours: windowHours, isApproved: true });
      const slotStartsAt = APPOINTMENT + windowHours * HOUR;
      const cancelDeadline = slotStartsAt - windowHours * HOUR;
      const bookingId = await seedBooking(result, { providerProfileId: providerId, slotStartsAt, cancelDeadline });
      seeded.push({ providerId, bookingId, cancelDeadline });
    }
    // Put the database back at version 17 with no stored policies: the
    // shape of a database created before issue #349.
    result.sqlite.exec("UPDATE schema_version SET version = 17");
    result.sqlite.exec("UPDATE provider_profiles SET cancellation_policy = NULL");
    result.sqlite.exec("UPDATE bookings SET cancellation_policy = NULL");

    runMigrations(result.sqlite);

    for (const entry of seeded) {
      const profile = result.sqlite
        .prepare("SELECT cancellation_policy FROM provider_profiles WHERE id = ?")
        .get(entry.providerId) as { cancellation_policy: string | null };
      assert.ok(profile.cancellation_policy, "profile gained a stored policy");
      const booking = result.sqlite
        .prepare("SELECT cancellation_policy, cancel_deadline FROM bookings WHERE id = ?")
        .get(entry.bookingId) as { cancellation_policy: string | null; cancel_deadline: number };
      assert.ok(booking.cancellation_policy, "booking gained a stored policy");
      for (const delta of [-1, 0, 1]) {
        const now = entry.cancelDeadline + delta;
        const oldOutcome = now <= entry.cancelDeadline ? "refund-client" : "pay-provider";
        assert.equal(
          computeSuggestedOutcome("client-cancel", { cancelDeadline: booking.cancel_deadline, cancellationPolicy: booking.cancellation_policy }, now),
          oldOutcome,
          `booking ${entry.bookingId} at deadline ${delta >= 0 ? "+" : ""}${delta}s keeps its old outcome`,
        );
      }
    }
  } finally {
    closeDatabase(result);
  }
});
