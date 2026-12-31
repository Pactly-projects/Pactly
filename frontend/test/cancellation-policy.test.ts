/** Issue #349: frontend renders the cancellation schedule from the payload. */
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  cancellationDeadlineForPolicy,
  formatRefundBps,
  policyFromWindow,
  scheduleRows,
} from "../src/lib/cancellationPolicy.ts";

test("scheduleRows formats each tier from the payload policy", () => {
  const policy = {
    tiers: [
      { hoursBefore: 48, refundBps: 10000 },
      { hoursBefore: 12, refundBps: 5000 },
      { hoursBefore: 0, refundBps: 0 },
    ],
    providerCancelRefundBps: 10000,
    clientNoShowRefundBps: 0,
    providerNoShowRefundBps: 10000,
  };
  assert.deepEqual(scheduleRows(policy).map((row) => row.label), [
    "12-48 hours before: full refund (100%)",
    "0-12 hours before: 50% refund",
    "0+ hours before: no refund (0%)",
  ]);
  assert.equal(formatRefundBps(1250), "12.5%");
  assert.equal(cancellationDeadlineForPolicy(policy, 100_000), 100_000 - 48 * 3600);
});

test("a missing policy falls back to the one-tier window", () => {
  const policy = policyFromWindow(24);
  assert.deepEqual(policy.tiers, [{ hoursBefore: 24, refundBps: 10000 }]);
  assert.equal(cancellationDeadlineForPolicy(policy, 100_000), 100_000 - 24 * 3600);
});
