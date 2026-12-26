/** Issue #347's HTTP boundary: POST /bookings/series/hold, GET
 * /bookings/series/:id, and the series lock refusal on Trustless Work. */
import "./testConfigEnv.js";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import assert from "node:assert/strict";
import { createTestApp } from "./appHelper.js";
import { replaceFutureSlots } from "../src/db/availabilitySlots.js";
import { getBookingSeriesById, listSeriesOccurrences } from "../src/db/bookingSeries.js";
import { resetUsdcAssetCacheForTests, resolveUsdcAsset } from "../src/anchor/usdc.js";
import { weeklyOccurrenceStarts } from "../src/services/timezone.js";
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
  return { authorization: `Bearer ${token}`, "x-pactly-assertion": assertionToken };
}

async function primeUsdcAssetCache(): Promise<void> {
  resetUsdcAssetCacheForTests();
  await resolveUsdcAsset({ fetchImpl: async () => ({ ok: true, status: 200, text: async () => FAKE_STELLAR_TOML }) });
}

test("POST /bookings/series/hold creates a series, GET returns it with occurrences, and Trustless Work lock refuses clearly", async () => {
  const result = openTestDatabase();
  try {
    await primeUsdcAssetCache();
    const providerProfileId = await seedProviderProfile(result, {
      isApproved: true,
      priceAmount: "10000000",
      depositRateBps: 2000,
      cancellationWindowHours: 1,
    });
    const now = Math.floor(Date.now() / 1000);
    const first = now + 7200;
    const slots = weeklyOccurrenceStarts(first, 3, "UTC");
    await replaceFutureSlots(result.db, providerProfileId, slots, now);

    const clientWallet = `GCLIENT${randomBytes(16).toString("hex").toUpperCase()}`;
    const app = createTestApp(result.db);
    const headers = { ...(await authHeader(clientWallet)), "content-type": "application/json" };

    const holdResponse = await app.request("/bookings/series/hold", {
      method: "POST",
      headers,
      body: JSON.stringify({ providerId: providerProfileId, slotStartsAt: first, occurrenceCount: 3 }),
    });
    assert.equal(holdResponse.status, 201);
    const held = (await holdResponse.json()) as {
      seriesId: string;
      state: string;
      occurrences: Array<{ bookingId: string; slotStartsAt: number; deposit: { amount: string } }>;
    };
    assert.equal(held.state, "held");
    assert.equal(held.occurrences.length, 3);
    assert.equal(held.occurrences[0]!.slotStartsAt, first);
    assert.equal(held.occurrences[0]!.deposit.amount, "2000000");

    const getResponse = await app.request(`/bookings/series/${held.seriesId}`, { headers });
    assert.equal(getResponse.status, 200);
    const view = (await getResponse.json()) as {
      id: string;
      state: string;
      occurrences: Array<{ bookingId: string; state: string; escrowState: null }>;
    };
    assert.equal(view.id, held.seriesId);
    assert.equal(view.state, "held");
    assert.equal(view.occurrences.length, 3);
    assert.ok(view.occurrences.every((occurrence) => occurrence.state === "held" && occurrence.escrowState === null));

    const strangerHeaders = { ...(await authHeader(`GSTRANGER${randomBytes(12).toString("hex").toUpperCase()}`)), "content-type": "application/json" };
    const strangerResponse = await app.request(`/bookings/series/${held.seriesId}`, { headers: strangerHeaders });
    assert.equal(strangerResponse.status, 404);
    assert.equal(((await strangerResponse.json()) as { code: string }).code, "SERIES_NOT_FOUND");

    const lockResponse = await app.request(`/bookings/series/${held.seriesId}/lock`, {
      method: "POST",
      headers,
      body: JSON.stringify({}),
    });
    assert.equal(lockResponse.status, 409);
    const lockBody = (await lockResponse.json()) as { code: string; message: string };
    assert.equal(lockBody.code, "SERIES_LOCK_UNSUPPORTED");
    assert.match(lockBody.message, /Trustless Work/);
    assert.equal((await getBookingSeriesById(result.db, held.seriesId))?.state, "held");
    const rows = await listSeriesOccurrences(result.db, held.seriesId);
    assert.ok(rows.every(({ booking }) => booking.escrowContractId === null));
  } finally {
    closeDatabase(result);
  }
});

test("POST /bookings/series/hold returns 409 SERIES_CONFLICT naming the conflicting date and creates nothing", async () => {
  const result = openTestDatabase();
  try {
    await primeUsdcAssetCache();
    const providerProfileId = await seedProviderProfile(result, { isApproved: true, cancellationWindowHours: 1 });
    const now = Math.floor(Date.now() / 1000);
    const first = now + 7200;
    const slots = weeklyOccurrenceStarts(first, 4, "UTC");
    await replaceFutureSlots(result.db, providerProfileId, slots, now);
    const clientWallet = `GCLIENT${randomBytes(16).toString("hex").toUpperCase()}`;
    const app = createTestApp(result.db);
    const headers = { ...(await authHeader(clientWallet)), "content-type": "application/json" };

    // Another wallet takes week three first.
    const otherWallet = `GOTHER${randomBytes(16).toString("hex").toUpperCase()}`;
    const otherHold = await app.request("/bookings/hold", {
      method: "POST",
      headers: { ...(await authHeader(otherWallet)), "content-type": "application/json" },
      body: JSON.stringify({ providerId: providerProfileId, slotStartsAt: slots[2]! }),
    });
    assert.equal(otherHold.status, 201);

    const response = await app.request("/bookings/series/hold", {
      method: "POST",
      headers,
      body: JSON.stringify({ providerId: providerProfileId, slotStartsAt: first, occurrenceCount: 4 }),
    });
    assert.equal(response.status, 409);
    const body = (await response.json()) as { code: string; details: { dates: string[] } };
    assert.equal(body.code, "SERIES_CONFLICT");
    const date = new Date(slots[2]! * 1000).toISOString().slice(0, 10);
    assert.ok(body.details.dates.includes(date));
    const seriesCount = (result.sqlite.prepare("SELECT COUNT(*) AS n FROM booking_series").get() as { n: number }).n;
    assert.equal(seriesCount, 0);
  } finally {
    closeDatabase(result);
  }
});
