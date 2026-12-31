/**
 * Issue #348: managing a booking series -- preview per-occurrence outcomes,
 * end the series idempotently per occurrence, and refuse moving one
 * occurrence onto a sibling's slot.
 */
import "./testConfigEnv.js";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import assert from "node:assert/strict";
import { StrKey } from "@stellar/stellar-sdk";

import { createTestApp } from "./appHelper.js";
import { replaceFutureSlots } from "../src/db/availabilitySlots.js";
import { getBookingSeriesById } from "../src/db/bookingSeries.js";
import { setEscrowActionSubmittedAtSync, updateEscrowContractId, updateEscrowStateSync } from "../src/db/bookings.js";
import { insertEscrowProcessedEventIfNew } from "../src/db/escrowProcessedEvents.js";
import { resetUsdcAssetCacheForTests, resolveUsdcAsset } from "../src/anchor/usdc.js";
import { weeklyOccurrenceStarts } from "../src/services/timezone.js";
import type { EscrowAdapter } from "../src/escrow/interface.js";
import { closeDatabase, openTestDatabase, seedProviderProfile, sessionAssertion, sessionJwt } from "./helpers.js";

const USDC_ISSUER = "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN";
const FAKE_STELLAR_TOML = `
WEB_AUTH_ENDPOINT="https://anchor.example/auth"
SIGNING_KEY="GDKM7BQVFI7YFRKJZW7VP2QRTGGQBZIVIMSQ3EYKPXKN2ZFOZ6RA6OFY"

[[CURRENCIES]]
code="USDC"
issuer="${USDC_ISSUER}"
`;

async function authHeader(walletAddress: string): Promise<Record<string, string>> {
  const token = await sessionJwt(walletAddress);
  const assertionToken = await sessionAssertion(walletAddress);
  return { authorization: `Bearer ${token}`, "x-pactly-assertion": assertionToken, "content-type": "application/json" };
}

async function primeUsdcAssetCache(): Promise<void> {
  resetUsdcAssetCacheForTests();
  await resolveUsdcAsset({ fetchImpl: async () => ({ ok: true, status: 200, text: async () => FAKE_STELLAR_TOML }) });
}

function fakeContractId(): string {
  return StrKey.encodeContract(randomBytes(32));
}

function fakeAdapter(): EscrowAdapter {
  const unimplemented = (name: string) => () => {
    throw new Error(`${name} should not have been called`);
  };
  return {
    deploy: unimplemented("deploy"),
    fund: unimplemented("fund"),
    complete: unimplemented("complete"),
    approve: unimplemented("approve"),
    release: unimplemented("release"),
    startDispute: async (input) => ({
      unsignedXdr: `xdr-dispute-${input.contractId}`,
      txHash: `tx-dispute-${input.contractId}`,
    }),
    resolveDispute: unimplemented("resolveDispute"),
    submit: unimplemented("submit"),
  };
}

async function createSeries(
  app: ReturnType<typeof createTestApp>,
  options: { providerProfileId: string; headers: Record<string, string>; count: number; first: number },
) {
  const response = await app.request("/bookings/series/hold", {
    method: "POST",
    headers: options.headers,
    body: JSON.stringify({
      providerId: options.providerProfileId,
      slotStartsAt: options.first,
      occurrenceCount: options.count,
    }),
  });
  assert.equal(response.status, 201);
  return (await response.json()) as {
    seriesId: string;
    occurrences: Array<{ bookingId: string; slotStartsAt: number }>;
  };
}

function lockOccurrence(
  result: ReturnType<typeof openTestDatabase>,
  bookingId: string,
  lifecycleAction: "funded" | "disputed" | "released" = "funded",
  cancelDeadline?: number,
) {
  const contractId = fakeContractId();
  updateEscrowContractId(result.db, bookingId, contractId);
  updateEscrowStateSync(result.db, bookingId, lifecycleAction === "released" ? "released" : "locked");
  if (cancelDeadline !== undefined) {
    result.sqlite.prepare("UPDATE bookings SET cancel_deadline = ? WHERE id = ?").run(cancelDeadline, bookingId);
  }
  insertEscrowProcessedEventIfNew(result.db, {
    bookingId,
    contractId,
    lifecycleAction,
    amount: "2000000",
    ledgerSeq: "1",
    isAnomaly: false,
    processedAt: Date.now(),
  });
  return contractId;
}

test("preview lists refund, forfeit, disputed and released outcomes; end builds only eligible future occurrences", async () => {
  const result = openTestDatabase();
  try {
    await primeUsdcAssetCache();
    const now = Math.floor(Date.now() / 1000);
    const first = now + 7200;
    const providerProfileId = await seedProviderProfile(result, {
      isApproved: true,
      priceAmount: "10000000",
      depositRateBps: 2000,
      cancellationWindowHours: 1,
    });
    const slots = weeklyOccurrenceStarts(first, 4, "UTC");
    await replaceFutureSlots(result.db, providerProfileId, slots, now);
    const clientWallet = `GCLIENT${randomBytes(16).toString("hex").toUpperCase()}`;
    const app = createTestApp(result.db, { escrowAdapter: fakeAdapter() });
    const headers = await authHeader(clientWallet);
    const series = await createSeries(app, { providerProfileId, headers, count: 4, first });
    const [refundId, forfeitId, disputedId, releasedId] = series.occurrences.map((occurrence) => occurrence.bookingId);

    // Week 1: locked inside the cancellation window -> refund.
    lockOccurrence(result, refundId!, "funded");
    // Week 2: locked after the cancellation deadline -> forfeit.
    lockOccurrence(result, forfeitId!, "funded", now - 3600);
    // Week 3: already disputed -> listed, untouched.
    lockOccurrence(result, disputedId!, "disputed");
    // Week 4: already released -> listed, untouched.
    lockOccurrence(result, releasedId!, "released");

    const previewResponse = await app.request(`/bookings/series/${series.seriesId}/end/preview`, { headers });
    assert.equal(previewResponse.status, 200);
    const preview = (await previewResponse.json()) as {
      occurrences: Array<{ bookingId: string; outcome: string; eligible: boolean; reason?: string }>;
      eligibleCount: number;
      refundCount: number;
      forfeitCount: number;
    };
    assert.equal(preview.eligibleCount, 2);
    assert.equal(preview.refundCount, 1);
    assert.equal(preview.forfeitCount, 1);
    assert.equal(preview.occurrences.find((o) => o.bookingId === refundId)?.outcome, "refund");
    assert.equal(preview.occurrences.find((o) => o.bookingId === forfeitId)?.outcome, "forfeit");
    assert.equal(preview.occurrences.find((o) => o.bookingId === disputedId)?.eligible, false);
    assert.equal(preview.occurrences.find((o) => o.bookingId === disputedId)?.reason, "disputed");
    assert.equal(preview.occurrences.find((o) => o.bookingId === releasedId)?.eligible, false);
    assert.equal(preview.occurrences.find((o) => o.bookingId === releasedId)?.reason, "released");

    const endResponse = await app.request(`/bookings/series/${series.seriesId}/end`, {
      method: "POST",
      headers,
      body: JSON.stringify({}),
    });
    assert.equal(endResponse.status, 200);
    const ended = (await endResponse.json()) as {
      results: Array<{ bookingId: string; status: string; outcome: string; unsignedXdr?: string }>;
      succeeded: string[];
    };
    assert.deepEqual(ended.succeeded.sort(), [refundId!, forfeitId!].sort());
    const builtRefund = ended.results.find((item) => item.bookingId === refundId);
    assert.equal(builtRefund?.status, "built");
    assert.equal(builtRefund?.outcome, "refund");
    assert.match(builtRefund?.unsignedXdr ?? "", /^xdr-dispute-/);
    const builtForfeit = ended.results.find((item) => item.bookingId === forfeitId);
    assert.equal(builtForfeit?.outcome, "forfeit");
    assert.equal(ended.results.find((item) => item.bookingId === disputedId)?.status, "skipped");
    assert.equal(ended.results.find((item) => item.bookingId === releasedId)?.status, "skipped");
    assert.equal((await getBookingSeriesById(result.db, series.seriesId))?.state, "held");
  } finally {
    closeDatabase(result);
  }
});

test("end the series is idempotent per occurrence and retry only touches failed ids", async () => {
  const result = openTestDatabase();
  try {
    await primeUsdcAssetCache();
    const now = Math.floor(Date.now() / 1000);
    const first = now + 7200;
    const providerProfileId = await seedProviderProfile(result, {
      isApproved: true,
      cancellationWindowHours: 1,
    });
    const slots = weeklyOccurrenceStarts(first, 3, "UTC");
    await replaceFutureSlots(result.db, providerProfileId, slots, now);
    const clientWallet = `GCLIENT${randomBytes(16).toString("hex").toUpperCase()}`;
    const app = createTestApp(result.db, { escrowAdapter: fakeAdapter() });
    const headers = await authHeader(clientWallet);
    const series = await createSeries(app, { providerProfileId, headers, count: 3, first });
    const [a, b] = series.occurrences.map((occurrence) => occurrence.bookingId);

    // Two locked future occurrences: build both once.
    lockOccurrence(result, a!, "funded");
    // Second occurrence is an unpaid hold: cancelled directly.
    const firstEnd = await app.request(`/bookings/series/${series.seriesId}/end`, {
      method: "POST",
      headers,
      body: JSON.stringify({}),
    });
    assert.equal(firstEnd.status, 200);
    const firstBody = (await firstEnd.json()) as {
      results: Array<{ bookingId: string; status: string }>;
      succeeded: string[];
    };
    assert.equal(firstBody.results.find((item) => item.bookingId === a)?.status, "built");
    assert.equal(firstBody.results.find((item) => item.bookingId === b)?.status, "hold-cancelled");

    // Mark the locked occurrence as already submitted; the cancelled hold row
    // is gone. Repeating the end must not build or cancel either again.
    setEscrowActionSubmittedAtSync(result.db, a!, "dispute", now);
    const secondEnd = await app.request(`/bookings/series/${series.seriesId}/end`, {
      method: "POST",
      headers,
      body: JSON.stringify({}),
    });
    assert.equal(secondEnd.status, 200);
    const secondBody = (await secondEnd.json()) as {
      results: Array<{ bookingId: string; status: string; reason?: string }>;
      succeeded: string[];
      skipped: string[];
    };
    assert.deepEqual(secondBody.succeeded, []);
    assert.equal(secondBody.results.find((item) => item.bookingId === a)?.status, "skipped");
    assert.equal(secondBody.results.find((item) => item.bookingId === a)?.reason, "in-progress");
    assert.equal(secondBody.results.find((item) => item.bookingId === b), undefined, "the cancelled hold is no longer an occurrence");

    // A retry naming only one failed occurrence returns only that occurrence.
    const retry = await app.request(`/bookings/series/${series.seriesId}/end`, {
      method: "POST",
      headers,
      body: JSON.stringify({ bookingIds: [a] }),
    });
    assert.equal(retry.status, 200);
    const retryBody = (await retry.json()) as { results: Array<{ bookingId: string; status: string }> };
    assert.equal(retryBody.results.length, 1);
    assert.equal(retryBody.results[0]?.bookingId, a);
    assert.equal(retryBody.results[0]?.status, "skipped");

    // Another wallet cannot preview or end the series.
    const strangerHeaders = await authHeader(`GSTRANGER${randomBytes(12).toString("hex").toUpperCase()}`);
    const stranger = await app.request(`/bookings/series/${series.seriesId}/end/preview`, { headers: strangerHeaders });
    assert.equal(stranger.status, 404);
  } finally {
    closeDatabase(result);
  }
});

test("an occurrence cannot be moved onto a sibling occurrence's slot", async () => {
  const result = openTestDatabase();
  try {
    await primeUsdcAssetCache();
    const now = Math.floor(Date.now() / 1000);
    const first = now + 7200;
    const providerProfileId = await seedProviderProfile(result, {
      isApproved: true,
      cancellationWindowHours: 1,
    });
    const slots = weeklyOccurrenceStarts(first, 2, "UTC");
    await replaceFutureSlots(result.db, providerProfileId, slots, now);
    const clientWallet = `GCLIENT${randomBytes(16).toString("hex").toUpperCase()}`;
    const app = createTestApp(result.db, { escrowAdapter: fakeAdapter() });
    const headers = await authHeader(clientWallet);
    const series = await createSeries(app, { providerProfileId, headers, count: 2, first });
    const [firstOccurrence, secondOccurrence] = series.occurrences;
    lockOccurrence(result, firstOccurrence!.bookingId, "funded");
    lockOccurrence(result, secondOccurrence!.bookingId, "funded");

    const response = await app.request(`/bookings/${firstOccurrence!.bookingId}/reschedule`, {
      method: "POST",
      headers,
      body: JSON.stringify({ slotStartsAt: secondOccurrence!.slotStartsAt }),
    });
    assert.equal(response.status, 409);
    assert.equal(((await response.json()) as { code: string }).code, "SLOT_UNAVAILABLE");
  } finally {
    closeDatabase(result);
  }
});

test("an unexpected failure while ending a series is reported without the internal error text", async () => {
  const result = openTestDatabase();
  try {
    await primeUsdcAssetCache();
    const now = Math.floor(Date.now() / 1000);
    const first = now + 7200;
    const providerProfileId = await seedProviderProfile(result, {
      isApproved: true,
      priceAmount: "10000000",
      depositRateBps: 2000,
      cancellationWindowHours: 1,
    });
    await replaceFutureSlots(result.db, providerProfileId, weeklyOccurrenceStarts(first, 2, "UTC"), now);
    const clientWallet = `GCLIENT${randomBytes(16).toString("hex").toUpperCase()}`;
    const adapter: EscrowAdapter = {
      ...fakeAdapter(),
      startDispute: async () => {
        throw new Error("upstream said: api key sk_internal_detail rejected");
      },
    };
    const app = createTestApp(result.db, { escrowAdapter: adapter });
    const headers = await authHeader(clientWallet);
    const series = await createSeries(app, { providerProfileId, headers, count: 2, first });
    const lockedId = series.occurrences[0]!.bookingId;
    lockOccurrence(result, lockedId, "funded");

    const response = await app.request(`/bookings/series/${series.seriesId}/end`, {
      method: "POST",
      headers,
      body: JSON.stringify({ bookingIds: [lockedId] }),
    });
    assert.equal(response.status, 200);
    const text = await response.text();
    assert.doesNotMatch(text, /sk_internal_detail|upstream said/);
    const body = JSON.parse(text) as { failed: string[]; results: Array<{ status: string; code?: string }> };
    assert.deepEqual(body.failed, [lockedId]);
    assert.equal(body.results[0]?.code, "END_SERIES_FAILED");
  } finally {
    closeDatabase(result);
  }
});
