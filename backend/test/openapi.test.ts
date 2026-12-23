import "./testConfigEnv.js";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { createApp } from "../src/app.js";
import { readOpenApi } from "../src/http/openapi.js";
import { closeDatabase, openTestDatabase } from "./helpers.js";

test("committed specification and generated frontend types are current", () => {
  const result = spawnSync(process.execPath, ["--import", "tsx", "scripts/generateOpenApi.ts", "--check"], {
    cwd: new URL("../", import.meta.url),
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});

test("every live Hono operation is covered, including files and the error envelope", async () => {
  const { db, ...database } = openTestDatabase();
  try {
    const app = createApp(db);
    const openapi = JSON.parse(readOpenApi());
    const missing = app.routes.filter(({ path, method }) => method !== "ALL"
      && !path.includes("*")
      && !openapi.paths[path.replace(/:(\w+)/g, "{$1}")]?.[method.toLowerCase()]);
    assert.deepEqual(missing, []);
    assert.ok(openapi.paths["/bookings/{id}/ics"].get.responses["200"].content["text/calendar"]);
    assert.ok(openapi.paths["/me/provider/bookings/export"].get.responses["200"].content["text/csv"]);
    assert.ok(openapi.paths["/bookings/{id}/release"].post.responses["403"]);
  } finally {
    closeDatabase({ db, ...database });
  }
});

test("body errors name the invalid field, and checked success responses pass", async () => {
  const database = openTestDatabase();
  try {
    const app = createApp(database.db, { validateResponses: true });
    const bad = await app.request("/auth/challenge", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ publicKey: 42, ignored: "accepted" }),
    });
    assert.equal(bad.status, 400);
    assert.deepEqual(await bad.json(), {
      code: "invalid_request", message: "Check the request fields.", details: { publicKey: "must be string" },
    });
    const health = await app.request("/health");
    assert.equal(health.status, 200);
    assert.deepEqual(await health.json(), { status: "ok" });
    const categories = await app.request("/categories");
    assert.equal(categories.status, 200);
    assert.deepEqual(await categories.json(), { categories: [] });
  } finally {
    closeDatabase(database);
  }
});

test("review and waitlist calls reach the existing services under wallet authentication", async () => {
  const { Keypair } = await import("@stellar/stellar-sdk");
  const { issuePactlyJwt } = await import("../src/auth/challenge.js");
  const { seedProviderProfile, seedBooking } = await import("./helpers.js");
  const { bookings } = await import("../src/db/schema.js");
  const { eq } = await import("drizzle-orm");
  const database = openTestDatabase();
  try {
    const wallet = Keypair.random().publicKey();
    const provider = await seedProviderProfile(database, { isApproved: true });
    const booking = await seedBooking(database, { clientWalletAddress: wallet, providerProfileId: provider });
    await database.db.update(bookings).set({ escrowState: "released" }).where(eq(bookings.id, booking));
    const app = createApp(database.db, { validateResponses: true });
    const headers = { authorization: `Bearer ${await issuePactlyJwt(wallet)}`, "content-type": "application/json" };
    const review = await app.request(`/bookings/${booking}/review`, {
      method: "POST", headers, body: JSON.stringify({ rating: 5, comment: "Great appointment" }),
    });
    assert.equal(review.status, 201, await review.clone().text());
    assert.equal((await review.json() as { review: { rating: number } }).review.rating, 5);
    const waitlist = await app.request(`/providers/${provider}/waitlist`, {
      method: "POST", headers, body: JSON.stringify({ date: "2030-01-01", note: "Please notify me" }),
    });
    assert.equal(waitlist.status, 201, await waitlist.clone().text());
    assert.deepEqual(await waitlist.json(), { ok: true });
  } finally {
    closeDatabase(database);
  }
});
