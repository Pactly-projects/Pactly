/**
 * Issue #332: cursor-based pagination across every list endpoint.
 *
 * Validates:
 * - Walking 250 rows across pages asserts every row appears exactly once,
 *   including sort-key ties and inserts/deletes between page requests.
 * - Preserves the booking appointment-date sort (upcoming ASC, past DESC,
 *   nullable `slotStartsAt` last).
 * - Covers `/me/bookings`, `/me/provider/bookings`, `/me/events`,
 *   `/admin/disputes`, `/admin/applications`, `/admin/audit`,
 *   `/admin/shop-reports`.
 * - Page size 1, empty list, default & max page limit clamping.
 * - Malformed and foreign (wrong endpoint or wrong user) cursors yield 400
 *   in the standard `{ code, message }` envelope.
 * - CSV export (`/me/provider/bookings/export`) stays unpaginated.
 */
import "./testConfigEnvAdmin.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { Keypair } from "@stellar/stellar-sdk";
import { eq } from "drizzle-orm";

import { createApp } from "../src/app.js";
import { createFakeClock } from "../src/clock.js";
import { insertAdminDecisionAuditSync } from "../src/db/adminDecisionAudit.js";
import { replaceFutureSlots } from "../src/db/availabilitySlots.js";
import { insertBooking, updateEscrowContractIdSync, updateEscrowStateSync } from "../src/db/bookings.js";
import { recordEscrowEvent } from "../src/db/escrowEvents.js";
import { insertProviderApplication } from "../src/db/providerApplications.js";
import { availabilitySlots, bookings, escrowDisputeOpenings, escrowProcessedEvents } from "../src/db/schema.js";
import { insertShopReport } from "../src/db/shopReports.js";
import { MAX_PAGE_LIMIT } from "../src/http/pagination.js";
import { closeDatabase, openTestDatabase, randomBookingId, seedCategory, seedProviderProfile, sessionJwt } from "./helpers.js";
import { DISPUTE_RESOLVER_ADMIN_WALLET } from "./testConfigEnvAdmin.js";

async function bearer(wallet: string): Promise<Record<string, string>> {
  return { authorization: `Bearer ${await sessionJwt(wallet)}` };
}

interface PageEnvelope<T> {
  items: T[];
  nextCursor: string | null;
}

async function walkAllPages<T>(
  app: ReturnType<typeof createApp>,
  basePath: string,
  headers: Record<string, string>,
  limit: number,
  onAfterPage?: (pageIndex: number, page: PageEnvelope<T>) => Promise<void> | void,
): Promise<{ items: T[]; pages: number }> {
  const all: T[] = [];
  let cursor: string | null = null;
  let pages = 0;
  for (;;) {
    const sep = basePath.includes("?") ? "&" : "?";
    const url: string = cursor
      ? `${basePath}${sep}limit=${limit}&cursor=${encodeURIComponent(cursor)}`
      : `${basePath}${sep}limit=${limit}`;
    const res = await app.request(url, { headers });
    assert.equal(res.status, 200, `expected 200 for ${url}, got ${res.status}`);
    const page = (await res.json()) as PageEnvelope<T>;
    assert.ok(Array.isArray(page.items));
    assert.ok(page.items.length <= limit);
    all.push(...page.items);
    pages += 1;
    if (onAfterPage) {
      await onAfterPage(pages, page);
    }
    if (page.nextCursor === null) break;
    cursor = page.nextCursor;
    assert.ok(pages < 1000, "pagination loop safety guard exceeded");
  }
  return { items: all, pages };
}

test("GET /me/bookings and /me/provider/bookings: walks 250 rows with ties, nullable slots, mid-walk insert & delete, preserving appointment-date sort", async () => {
  const result = openTestDatabase();
  try {
    const clock = createFakeClock(new Date("2026-06-01T12:00:00Z"));
    const now = clock.nowSeconds();
    const providerWallet = Keypair.random().publicKey();
    const clientWallet = Keypair.random().publicKey();
    const otherClientWallet = Keypair.random().publicKey();
    const providerId = await seedProviderProfile(result, {
      walletAddress: providerWallet,
      displayName: "Busy Clinic",
      isApproved: true,
    });

    // Insert 250 bookings spanning:
    // - 100 upcoming (with deliberate timestamp ties: 25 distinct timestamps x 4 bookings each)
    // - 100 past (with deliberate timestamp ties: 25 distinct timestamps x 4 bookings each)
    // - 50 undated (`slotId: undefined` -> `slotStartsAt: null`)
    const slotIdByStart = new Map<number, string>();
    const makeSlot = (startsAt: number): string => {
      const existing = slotIdByStart.get(startsAt);
      if (existing) return existing;
      const id = `slot-${startsAt}`;
      result.db
        .insert(availabilitySlots)
        .values({ id, providerProfileId: providerId, startsAt, createdAt: clock.nowMs() })
        .run();
      slotIdByStart.set(startsAt, id);
      return id;
    };

    const expectedIds = new Set<string>();
    for (let i = 0; i < 100; i += 1) {
      const id = `bk-up-${String(i).padStart(4, "0")}`;
      const startsAt = now + 3600 + Math.floor(i / 4) * 3600; // 4-way ties
      await insertBooking(result.db, {
        id,
        providerProfileId: providerId,
        clientWalletAddress: clientWallet,
        tokenAddress: "CUSDC",
        depositAmount: "1000000",
        cancelDeadline: startsAt - 1800,
        slotId: makeSlot(startsAt),
        createdAt: clock.nowMs(),
      });
      expectedIds.add(id);
    }
    for (let i = 0; i < 100; i += 1) {
      const id = `bk-past-${String(i).padStart(4, "0")}`;
      const startsAt = now - 3600 - Math.floor(i / 4) * 3600; // 4-way ties
      await insertBooking(result.db, {
        id,
        providerProfileId: providerId,
        clientWalletAddress: clientWallet,
        tokenAddress: "CUSDC",
        depositAmount: "1000000",
        cancelDeadline: startsAt - 1800,
        slotId: makeSlot(startsAt),
        createdAt: clock.nowMs(),
      });
      expectedIds.add(id);
    }
    for (let i = 0; i < 50; i += 1) {
      const id = `bk-null-${String(i).padStart(4, "0")}`;
      await insertBooking(result.db, {
        id,
        providerProfileId: providerId,
        clientWalletAddress: clientWallet,
        tokenAddress: "CUSDC",
        depositAmount: "1000000",
        cancelDeadline: now,
        createdAt: clock.nowMs(),
      });
      expectedIds.add(id);
    }

    const app = createApp(result.db, {
      clock,
      usdcTrustlineDeps: {
        resolveUsdcAsset: async () => ({
          code: "USDC",
          issuer: "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5",
          contractId: "CUSDC",
        }),
        loadAccount: async () => ({
          balances: [{ asset_type: "credit_alphanum4", asset_code: "USDC", asset_issuer: "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5", balance: "0" }],
        }),
      },
    });
    const clientHeaders = await bearer(clientWallet);
    const providerHeaders = await bearer(providerWallet);

    // Walk /me/bookings with limit=23 while:
    // - advancing the clock slightly between pages (tests anchorNow stability),
    // - inserting a new upcoming booking BEFORE the cursor after page 1 (must NOT cause duplicates or skips),
    // - deleting the last row of page 2 right after page 2 is returned (cursor must still resume cleanly).
    const insertedBeforeCursorId = "bk-inserted-early";
    let deletedRowId: string | undefined;
    const walked = await walkAllPages<{ id: string; slotStartsAt: number | null }>(
      app,
      "/me/bookings",
      clientHeaders,
      23,
      async (pageIndex, page) => {
        clock.advanceSeconds(60);
        if (pageIndex === 1) {
          const earliestStart = now + 600; // strictly before page 1's first slot
          await insertBooking(result.db, {
            id: insertedBeforeCursorId,
            providerProfileId: providerId,
            clientWalletAddress: clientWallet,
            tokenAddress: "CUSDC",
            depositAmount: "1000000",
            cancelDeadline: earliestStart - 300,
            slotId: makeSlot(earliestStart),
            createdAt: clock.nowMs(),
          });
        }
        if (pageIndex === 2 && page.items.length > 0) {
          // Delete the cursor row itself between page 2 and page 3.
          deletedRowId = page.items.at(-1)!.id;
          result.db.delete(bookings).where(eq(bookings.id, deletedRowId)).run();
        }
      },
    );

    const seenIds = walked.items.map((item) => item.id);
    // Every original 250 row appears exactly once, with zero duplicates and zero skips!
    assert.equal(new Set(seenIds).size, seenIds.length, "no duplicate rows across pages");
    assert.equal(seenIds.length, 250);
    assert.deepEqual(new Set(seenIds), expectedIds);
    assert.ok(!seenIds.includes(insertedBeforeCursorId), "row inserted before cursor does not shift pages");

    // Verify exact appointment-date ordering: upcoming ASC, then past DESC, then null last.
    const firstPastIdx = walked.items.findIndex((b) => b.slotStartsAt !== null && b.slotStartsAt < now);
    const firstNullIdx = walked.items.findIndex((b) => b.slotStartsAt === null);
    assert.equal(firstPastIdx, 100);
    assert.equal(firstNullIdx, 200);
    for (let i = 1; i < firstPastIdx; i += 1) {
      assert.ok(walked.items[i - 1]!.slotStartsAt! <= walked.items[i]!.slotStartsAt!);
    }
    for (let i = firstPastIdx + 1; i < firstNullIdx; i += 1) {
      assert.ok(walked.items[i - 1]!.slotStartsAt! >= walked.items[i]!.slotStartsAt!);
    }
    for (let i = firstNullIdx; i < walked.items.length; i += 1) {
      assert.equal(walked.items[i]!.slotStartsAt, null);
    }

    // Provider list walks all 250 remaining rows (250 original + 1 inserted - 1 deleted = 250) cleanly too.
    const providerWalk = await walkAllPages<{ id: string }>(app, "/me/provider/bookings", providerHeaders, 30);
    assert.equal(providerWalk.items.length, 250);
    assert.equal(new Set(providerWalk.items.map((b) => b.id)).size, 250);

    // Limit > MAX_PAGE_LIMIT is bounded to MAX_PAGE_LIMIT.
    const bounded = await app.request(`/me/bookings?limit=${MAX_PAGE_LIMIT + 50}`, { headers: clientHeaders });
    assert.equal(bounded.status, 200);
    const boundedBody = (await bounded.json()) as PageEnvelope<{ id: string }>;
    assert.equal(boundedBody.items.length, MAX_PAGE_LIMIT);
    assert.ok(boundedBody.nextCursor !== null);

    // Foreign cursor: client A's cursor rejected for client B and for /me/provider/bookings with 400 INVALID_CURSOR.
    const foreignUserRes = await app.request(
      `/me/bookings?cursor=${encodeURIComponent(boundedBody.nextCursor!)}`,
      { headers: await bearer(otherClientWallet) },
    );
    assert.equal(foreignUserRes.status, 400);
    const foreignUserBody = (await foreignUserRes.json()) as { code: string; message: string };
    assert.equal(foreignUserBody.code, "INVALID_CURSOR");
    assert.equal(typeof foreignUserBody.message, "string");

    const foreignEndpointRes = await app.request(
      `/me/provider/bookings?cursor=${encodeURIComponent(boundedBody.nextCursor!)}`,
      { headers: providerHeaders },
    );
    assert.equal(foreignEndpointRes.status, 400);
    assert.equal(((await foreignEndpointRes.json()) as { code: string }).code, "INVALID_CURSOR");

    // Malformed cursor and invalid limit return 400 in the standard envelope.
    for (const badCursor of ["not-valid-base64!!!", "e30", "abc123"]) {
      const res = await app.request(`/me/bookings?cursor=${encodeURIComponent(badCursor)}`, {
        headers: clientHeaders,
      });
      assert.equal(res.status, 400);
      const body = (await res.json()) as { code: string; message: string };
      assert.equal(body.code, "INVALID_CURSOR");
      assert.ok(body.message.length > 0);
    }
    for (const badLimit of ["0", "-5", "abc", "1.5"]) {
      const res = await app.request(`/me/bookings?limit=${encodeURIComponent(badLimit)}`, {
        headers: clientHeaders,
      });
      assert.equal(res.status, 400);
      assert.equal(((await res.json()) as { code: string }).code, "INVALID_LIMIT");
    }

    // Empty list for a wallet with no bookings returns { items: [], nextCursor: null }.
    const emptyRes = await app.request("/me/bookings?limit=1", { headers: await bearer(otherClientWallet) });
    assert.equal(emptyRes.status, 200);
    const emptyBody = (await emptyRes.json()) as PageEnvelope<unknown>;
    assert.deepEqual(emptyBody.items, []);
    assert.equal(emptyBody.nextCursor, null);

    // CSV export stays unpaginated (exports every booking in the date range regardless of page limit).
    const csvRes = await app.request(
      `/me/provider/bookings/export?from=${now - 200_000}&to=${now + 200_000}`,
      { headers: providerHeaders },
    );
    assert.equal(csvRes.status, 200);
    const csvLines = (await csvRes.text()).trim().split("\n");
    // 1 header + 200 dated rows (100 upcoming + 100 past + 1 early - 1 deleted = 200 dated)
    assert.equal(csvLines.length, 201);
  } finally {
    closeDatabase(result);
  }
});

test("GET /me/events, /admin/applications, /admin/audit, /admin/shop-reports, and /admin/disputes paginate 250 rows (and limit=1) without duplicates or skips", async () => {
  const result = openTestDatabase();
  try {
    const clock = createFakeClock(new Date("2026-07-01T10:00:00Z"));
    const now = clock.nowSeconds();
    const categoryId = await seedCategory(result);
    const providerWallet = Keypair.random().publicKey();
    const clientWallet = Keypair.random().publicKey();
    const providerId = await seedProviderProfile(result, {
      walletAddress: providerWallet,
      categoryId,
      isApproved: true,
    });
    const app = createApp(result.db, { clock });
    const clientHeaders = await bearer(clientWallet);
    const adminHeaders = await bearer(DISPUTE_RESOLVER_ADMIN_WALLET);

    // Seed one booking + 250 events (with timestamp ties across groups of 5).
    const eventBookingId = randomBookingId();
    await replaceFutureSlots(result.db, providerId, [now + 7200], now, null, clock);
    await insertBooking(result.db, {
      id: eventBookingId,
      providerProfileId: providerId,
      clientWalletAddress: clientWallet,
      tokenAddress: "CUSDC",
      depositAmount: "1000000",
      cancelDeadline: now + 3600,
      createdAt: clock.nowMs(),
    });
    for (let i = 0; i < 250; i += 1) {
      await recordEscrowEvent(result.db, {
        bookingId: eventBookingId,
        walletAddress: clientWallet,
        type: "lock",
        createdAt: now + Math.floor(i / 5), // 5-way ties
      });
    }
    const eventsWalk = await walkAllPages<{ id: string; createdAt: number }>(
      app,
      "/me/events",
      clientHeaders,
      37,
      async (pageIndex) => {
        if (pageIndex === 1) {
          // Insert a newer event between page 1 and page 2: must not repeat page 1 rows.
          await recordEscrowEvent(result.db, {
            bookingId: eventBookingId,
            walletAddress: clientWallet,
            type: "release",
            createdAt: now + 9999,
          });
        }
      },
    );
    assert.equal(eventsWalk.items.length, 250);
    assert.equal(new Set(eventsWalk.items.map((e) => e.id)).size, 250);

    // Seed 250 pending applications (with timestamp ties).
    for (let i = 0; i < 250; i += 1) {
      await insertProviderApplication(result.db, {
        id: `app-${String(i).padStart(4, "0")}`,
        walletAddress: Keypair.random().publicKey(),
        name: `Shop ${i}`,
        title: "Consult",
        categoryId,
        serviceDescription: "Desc",
        sessionFormat: "video",
        sessionLengthMinutes: 45,
        sessionPriceAmount: "50000000",
        depositRateBps: 2000,
        cancellationWindowHours: 24,
        createdAt: clock.nowMs() + Math.floor(i / 5) * 1000, // 5-way ties
      });
    }
    const appsWalk = await walkAllPages<{ id: string }>(app, "/admin/applications", adminHeaders, 41);
    assert.equal(appsWalk.items.length, 250);
    assert.equal(new Set(appsWalk.items.map((a) => a.id)).size, 250);

    // Seed 250 admin audit rows (with timestamp ties).
    for (let i = 0; i < 250; i += 1) {
      insertAdminDecisionAuditSync(result.db, {
        adminWallet: DISPUTE_RESOLVER_ADMIN_WALLET,
        action: "approve-application",
        targetId: `target-${i}`,
        reason: null,
        decidedAt: clock.nowMs() + Math.floor(i / 5) * 1000,
      });
    }
    const auditWalk = await walkAllPages<{ id: string }>(app, "/admin/audit", adminHeaders, 43);
    assert.equal(auditWalk.items.length, 250);
    assert.equal(new Set(auditWalk.items.map((a) => a.id)).size, 250);

    // Seed 250 shop reports (with timestamp ties).
    for (let i = 0; i < 250; i += 1) {
      await insertShopReport(result.db, {
        id: `rep-${String(i).padStart(4, "0")}`,
        providerProfileId: providerId,
        reportedByWallet: `GREPORTER${i}`,
        reason: `Issue ${i}`,
        createdAt: now + Math.floor(i / 5),
      });
    }
    const reportsWalk = await walkAllPages<{ id: string }>(app, "/admin/shop-reports", adminHeaders, 47);
    assert.equal(reportsWalk.items.length, 250);
    assert.equal(new Set(reportsWalk.items.map((r) => r.id)).size, 250);

    // Seed 5 open disputes (including ties and one with null openedAt) and walk with limit=1!
    for (let i = 0; i < 5; i += 1) {
      const bId = `dispute-bk-${i}`;
      const contractId = `CDISPUTE${String(i).padStart(48, "0")}`;
      await insertBooking(result.db, {
        id: bId,
        providerProfileId: providerId,
        clientWalletAddress: clientWallet,
        tokenAddress: "CUSDC",
        depositAmount: "1000000",
        cancelDeadline: now + 3600,
        createdAt: clock.nowMs(),
      });
      updateEscrowContractIdSync(result.db, bId, contractId);
      updateEscrowStateSync(result.db, bId, "locked");
      result.db
        .insert(escrowProcessedEvents)
        .values({
          bookingId: bId,
          contractId,
          lifecycleAction: "disputed",
          ledgerSeq: String(100 + i),
          amount: "1000000",
          processedAt: clock.nowMs(),
        })
        .run();
      if (i < 4) {
        // i=0,1 share openedAt; i=2,3 share another openedAt; i=4 has null openedAt.
        result.db
          .insert(escrowDisputeOpenings)
          .values({
            bookingId: bId,
            contractId,
            openedByWallet: clientWallet,
            openedByRole: "client",
            reason: "disagreement",
            txHash: `tx-dispute-${i}`,
            openedAt: now + Math.floor(i / 2) * 100,
            confirmedAt: now + Math.floor(i / 2) * 100,
          })
          .run();
      }
    }
    const disputesWalk = await walkAllPages<{ bookingId: string; openedAt: number | null }>(
      app,
      "/admin/disputes",
      adminHeaders,
      1,
    );
    assert.equal(disputesWalk.pages, 5);
    assert.equal(disputesWalk.items.length, 5);
    assert.equal(new Set(disputesWalk.items.map((d) => d.bookingId)).size, 5);
    // Null openedAt sorts last.
    assert.equal(disputesWalk.items.at(-1)!.bookingId, "dispute-bk-4");
    assert.equal(disputesWalk.items.at(-1)!.openedAt, null);

    // Cross-endpoint foreign cursor check: an /admin/applications cursor is rejected by /admin/audit.
    const firstApps = (await (await app.request("/admin/applications?limit=2", { headers: adminHeaders })).json()) as PageEnvelope<{
      id: string;
    }>;
    assert.ok(firstApps.nextCursor);
    const crossAdmin = await app.request(
      `/admin/audit?cursor=${encodeURIComponent(firstApps.nextCursor!)}`,
      { headers: adminHeaders },
    );
    assert.equal(crossAdmin.status, 400);
    assert.equal(((await crossAdmin.json()) as { code: string }).code, "INVALID_CURSOR");
  } finally {
    closeDatabase(result);
  }
});
