/**
 * Issue #265: waitlist routes -- join (the frontend's
 * `POST /providers/:id/waitlist`), list, leave, the shop panel view, and
 * booking rate-limit coverage.
 */
import "./testConfigEnv.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { Keypair } from "@stellar/stellar-sdk";

import { createApp } from "../src/app.js";
import { issuePactlyJwt } from "../src/auth/challenge.js";
import { replaceFutureSlots } from "../src/db/availabilitySlots.js";
import { RateLimitStore } from "../src/http/rateLimit.js";
import { closeDatabase, openTestDatabase, seedProviderProfile } from "./helpers.js";

async function auth(wallet: string): Promise<Record<string, string>> {
  return { authorization: `Bearer ${await issuePactlyJwt(wallet)}`, "content-type": "application/json" };
}

function tomorrow(): string {
  return new Date(Date.now() + 86400_000).toISOString().slice(0, 10);
}

test("join, list and leave a waitlist through the routes", async () => {
  const result = openTestDatabase();
  try {
    const providerWallet = Keypair.random().publicKey();
    const providerProfileId = await seedProviderProfile(result, { isApproved: true, walletAddress: providerWallet });
    const client = Keypair.random().publicKey();
    const app = createApp(result.db);
    const date = tomorrow();

    const joined = await app.request(`/providers/${providerProfileId}/waitlist`, {
      method: "POST",
      headers: await auth(client),
      body: JSON.stringify({ date, note: "Any time that day" }),
    });
    assert.equal(joined.status, 201);
    const joinedBody = (await joined.json()) as { ok: boolean; entry: { status: string; date: string } };
    assert.equal(joinedBody.ok, true);
    assert.equal(joinedBody.entry.status, "waiting");
    assert.equal(joinedBody.entry.date, date);

    // Duplicate join is a 409 the frontend can name.
    const duplicate = await app.request(`/providers/${providerProfileId}/waitlist`, {
      method: "POST",
      headers: await auth(client),
      body: JSON.stringify({ date }),
    });
    assert.equal(duplicate.status, 409);
    assert.equal(((await duplicate.json()) as { code: string }).code, "WAITLIST_ENTRY_EXISTS");

    // The client lists their own entries; another client sees none here.
    const mine = await app.request("/me/waitlist", { headers: await auth(client) });
    assert.equal(mine.status, 200);
    assert.equal(((await mine.json()) as { entries: unknown[] }).entries.length, 1);
    const stranger = await app.request(`/providers/${providerProfileId}/waitlist?date=${date}`, {
      headers: await auth(Keypair.random().publicKey()),
    });
    assert.equal(((await stranger.json()) as { entries: unknown[] }).entries.length, 0);

    // The shop sees the waitlist for the date, both ways.
    for (const path of [`/providers/${providerProfileId}/waitlist?date=${date}`, `/me/provider/waitlist?date=${date}`]) {
      const shop = await app.request(path, { headers: await auth(providerWallet) });
      assert.equal(shop.status, 200, path);
      const entries = ((await shop.json()) as { entries: Array<{ clientWalletAddress: string; status: string }> })
        .entries;
      assert.equal(entries.length, 1);
      assert.equal(entries[0]!.clientWalletAddress, client);
      assert.equal(entries[0]!.status, "waiting");
    }

    // Leave, then leaving again is a 404.
    const left = await app.request(`/providers/${providerProfileId}/waitlist?date=${date}`, {
      method: "DELETE",
      headers: await auth(client),
    });
    assert.equal(left.status, 200);
    const leftAgain = await app.request(`/providers/${providerProfileId}/waitlist?date=${date}`, {
      method: "DELETE",
      headers: await auth(client),
    });
    assert.equal(leftAgain.status, 404);
  } finally {
    closeDatabase(result);
  }
});

test("join refuses unknown provider, bad date, open slots, and unauthenticated calls", async () => {
  const result = openTestDatabase();
  try {
    const providerProfileId = await seedProviderProfile(result, { isApproved: true });
    const client = Keypair.random().publicKey();
    const app = createApp(result.db);
    const date = tomorrow();

    const unauthenticated = await app.request(`/providers/${providerProfileId}/waitlist`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ date }),
    });
    assert.equal(unauthenticated.status, 401);

    const unknown = await app.request(`/providers/nope/waitlist`, {
      method: "POST",
      headers: await auth(client),
      body: JSON.stringify({ date }),
    });
    assert.equal(unknown.status, 404);

    const badDate = await app.request(`/providers/${providerProfileId}/waitlist`, {
      method: "POST",
      headers: await auth(client),
      body: JSON.stringify({ date: "25-12-2026" }),
    });
    assert.equal(badDate.status, 400);

    // An open slot that day: book it instead of waitlisting.
    const slotStartsAt = Math.floor(Date.parse(`${date}T12:00:00Z`) / 1000);
    await replaceFutureSlots(result.db, providerProfileId, [slotStartsAt], Math.floor(Date.now() / 1000));
    const open = await app.request(`/providers/${providerProfileId}/waitlist`, {
      method: "POST",
      headers: await auth(client),
      body: JSON.stringify({ date }),
    });
    assert.equal(open.status, 409);
    assert.equal(((await open.json()) as { code: string }).code, "WAITLIST_SLOTS_AVAILABLE");
  } finally {
    closeDatabase(result);
  }
});

test("waitlist routes are covered by the booking rate limit", async () => {
  const result = openTestDatabase();
  try {
    const providerProfileId = await seedProviderProfile(result, { isApproved: true });
    const client = Keypair.random().publicKey();
    const app = createApp(result.db, {
      rateLimit: {
        booking: { max: 2, windowSeconds: 60 },
        store: new RateLimitStore(),
        now: () => 1_800_000_000_000,
      },
    });
    const headers = await auth(client);
    const first = await app.request(`/providers/${providerProfileId}/waitlist`, {
      method: "POST",
      headers,
      body: JSON.stringify({ date: tomorrow() }),
    });
    assert.equal(first.status, 201);
    const second = await app.request("/me/waitlist", { headers });
    assert.equal(second.status, 200);
    const third = await app.request("/me/waitlist", { headers });
    assert.equal(third.status, 429);
    assert.equal(((await third.json()) as { code: string }).code, "RATE_LIMITED");
  } finally {
    closeDatabase(result);
  }
});
