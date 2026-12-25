/**
 * `services/waitlist.ts` unit tests -- no network access.
 */
import "./testConfigEnv.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { eq } from "drizzle-orm";
import { Keypair } from "@stellar/stellar-sdk";

import {
  InvalidWaitlistDateError,
  InvalidWaitlistNoteError,
  ProviderNotFoundError,
  WaitlistEntryExistsError,
  WaitlistSlotsAvailableError,
  joinWaitlist,
  listWaitlistForDate,
  listClientWaitlist,
} from "../src/services/waitlist.js";
import { waitlistEntries, availabilitySlots } from "../src/db/schema.js";
import { closeDatabase, openTestDatabase, seedProviderProfile } from "./helpers.js";

test("joinWaitlist adds a client to the waitlist for a date with no open slots", async () => {
  const result = openTestDatabase();
  try {
    const providerProfileId = await seedProviderProfile(result, { isApproved: true });
    const now = Math.floor(Date.now() / 1000);
    const date = "2026-12-25";
    const clientWallet = Keypair.random().publicKey();

    const entry = await joinWaitlist(
      result.db,
      { providerProfileId, clientWalletAddress: clientWallet, date, note: "Please notify me" },
      { now },
    );

    assert.equal(entry.providerProfileId, providerProfileId);
    assert.equal(entry.clientWalletAddress, clientWallet);
    assert.equal(entry.date, date);
    assert.equal(entry.note, "Please notify me");

    const rows = await result.db.select().from(waitlistEntries).where(eq(waitlistEntries.id, entry.id)).limit(1);
    assert.equal(rows.length, 1);
    assert.equal(rows[0]!.clientWalletAddress, clientWallet);
  } finally {
    closeDatabase(result);
  }
});

test("joinWaitlist rejects when the provider does not exist", async () => {
  const result = openTestDatabase();
  try {
    const now = Math.floor(Date.now() / 1000);
    const date = "2026-12-25";
    const clientWallet = Keypair.random().publicKey();

    await assert.rejects(
      () => joinWaitlist(result.db, { providerProfileId: "nonexistent", clientWalletAddress: clientWallet, date }, { now }),
      ProviderNotFoundError,
    );
  } finally {
    closeDatabase(result);
  }
});

test("joinWaitlist rejects an invalid date format", async () => {
  const result = openTestDatabase();
  try {
    const providerProfileId = await seedProviderProfile(result, { isApproved: true });
    const now = Math.floor(Date.now() / 1000);
    const clientWallet = Keypair.random().publicKey();

    await assert.rejects(
      () => joinWaitlist(result.db, { providerProfileId, clientWalletAddress: clientWallet, date: "invalid-date" }, { now }),
      InvalidWaitlistDateError,
    );

    await assert.rejects(
      () => joinWaitlist(result.db, { providerProfileId, clientWalletAddress: clientWallet, date: "2026-13-01" }, { now }),
      InvalidWaitlistDateError,
    );
  } finally {
    closeDatabase(result);
  }
});

test("joinWaitlist rejects when the date has open slots", async () => {
  const result = openTestDatabase();
  try {
    const providerProfileId = await seedProviderProfile(result, { isApproved: true, sessionLengthMinutes: 60 });
    const now = Math.floor(Date.now() / 1000);
    const slotStartsAt = now + 86400; // tomorrow
    const date = new Date(slotStartsAt * 1000).toISOString().slice(0, 10);
    const clientWallet = Keypair.random().publicKey();

    await result.db.insert(availabilitySlots).values({
      id: "slot-1",
      providerProfileId,
      startsAt: slotStartsAt,
      createdAt: Date.now(),
    });

    await assert.rejects(
      () => joinWaitlist(result.db, { providerProfileId, clientWalletAddress: clientWallet, date }, { now }),
      WaitlistSlotsAvailableError,
    );
  } finally {
    closeDatabase(result);
  }
});

test("joinWaitlist rejects a duplicate entry for the same client/shop/date", async () => {
  const result = openTestDatabase();
  try {
    const providerProfileId = await seedProviderProfile(result, { isApproved: true });
    const now = Math.floor(Date.now() / 1000);
    const date = "2026-12-25";
    const clientWallet = Keypair.random().publicKey();

    const first = await joinWaitlist(
      result.db,
      { providerProfileId, clientWalletAddress: clientWallet, date },
      { now },
    );

    await assert.rejects(
      () => joinWaitlist(result.db, { providerProfileId, clientWalletAddress: clientWallet, date }, { now }),
      (error: unknown) => error instanceof WaitlistEntryExistsError && error.waitlistEntryId === first.id,
    );
  } finally {
    closeDatabase(result);
  }
});

test("joinWaitlist caps note at 300 characters", async () => {
  const result = openTestDatabase();
  try {
    const providerProfileId = await seedProviderProfile(result, { isApproved: true });
    const now = Math.floor(Date.now() / 1000);
    const date = "2026-12-25";
    const clientWallet = Keypair.random().publicKey();
    const longNote = "a".repeat(301);

    await assert.rejects(
      () => joinWaitlist(result.db, { providerProfileId, clientWalletAddress: clientWallet, date, note: longNote }, { now }),
      InvalidWaitlistNoteError,
    );

    // Exactly 300 characters should be allowed
    const okNote = "b".repeat(300);
    const entry = await joinWaitlist(
      result.db,
      { providerProfileId, clientWalletAddress: clientWallet, date, note: okNote },
      { now },
    );
    assert.equal(entry.note, okNote);
  } finally {
    closeDatabase(result);
  }
});

test("listWaitlistForDate returns waitlist entries for a provider's date", async () => {
  const result = openTestDatabase();
  try {
    const providerProfileId = await seedProviderProfile(result, { isApproved: true });
    const now = Math.floor(Date.now() / 1000);
    const date = "2026-12-25";
    const client1 = Keypair.random().publicKey();
    const client2 = Keypair.random().publicKey();

    await joinWaitlist(result.db, { providerProfileId, clientWalletAddress: client1, date, note: "First" }, { now: now - 100 });
    await joinWaitlist(result.db, { providerProfileId, clientWalletAddress: client2, date, note: "Second" }, { now });

    const entries = await listWaitlistForDate(result.db, providerProfileId, date);
    assert.equal(entries.length, 2);
    assert.equal(entries[0]!.clientWalletAddress, client1);
    assert.equal(entries[0]!.note, "First");
    assert.equal(entries[1]!.clientWalletAddress, client2);
    assert.equal(entries[1]!.note, "Second");
  } finally {
    closeDatabase(result);
  }
});

test("listClientWaitlist returns a client's waitlist entries across all providers", async () => {
  const result = openTestDatabase();
  try {
    const provider1 = await seedProviderProfile(result, { isApproved: true, displayName: "Provider One" });
    const provider2 = await seedProviderProfile(result, { isApproved: true, displayName: "Provider Two" });
    const now = Math.floor(Date.now() / 1000);
    const client = Keypair.random().publicKey();

    await joinWaitlist(result.db, { providerProfileId: provider1, clientWalletAddress: client, date: "2026-12-25", note: "For provider 1" }, { now: now - 100 });
    await joinWaitlist(result.db, { providerProfileId: provider2, clientWalletAddress: client, date: "2026-12-26", note: "For provider 2" }, { now });

    const entries = await listClientWaitlist(result.db, client);
    assert.equal(entries.length, 2);
    assert.equal(entries[0]!.providerProfileId, provider1);
    assert.equal(entries[0]!.providerDisplayName, "Provider One");
    assert.equal(entries[0]!.note, "For provider 1");
    assert.equal(entries[1]!.providerProfileId, provider2);
    assert.equal(entries[1]!.providerDisplayName, "Provider Two");
    assert.equal(entries[1]!.note, "For provider 2");
  } finally {
    closeDatabase(result);
  }
});
// ---------------------------------------------------------------------------
// Issue #265: matching freed slots, first claim, pass-on, edge cases.
// ---------------------------------------------------------------------------

const WAITLIST_NOW = 1_800_000_000;
const resolveUsdcForWaitlist = async () => ({ contractId: "CUSDCFAKECONTRACTID000000000000000000000000000000" });

async function waitlistFixture(slotStartsAt = WAITLIST_NOW + 86400) {
  const result = openTestDatabase();
  const providerProfileId = await seedProviderProfile(result, { isApproved: true, sessionLengthMinutes: 60 });
  const { replaceFutureSlots } = await import("../src/db/availabilitySlots.js");
  await replaceFutureSlots(result.db, providerProfileId, [slotStartsAt], WAITLIST_NOW);
  const date = new Date(slotStartsAt * 1000).toISOString().slice(0, 10);
  return { result, providerProfileId, slotStartsAt, date };
}

async function holdAndWaitlist(
  fixture: Awaited<ReturnType<typeof waitlistFixture>>,
  waiters: string[],
) {
  const { holdSlot } = await import("../src/services/booking.js");
  const holder = Keypair.random().publicKey();
  const hold = await holdSlot(
    fixture.result.db,
    { providerProfileId: fixture.providerProfileId, clientWalletAddress: holder, slotStartsAt: fixture.slotStartsAt },
    { now: WAITLIST_NOW, resolveUsdcAsset: resolveUsdcForWaitlist },
  );
  for (const [index, waiter] of waiters.entries()) {
    await joinWaitlist(
      fixture.result.db,
      { providerProfileId: fixture.providerProfileId, clientWalletAddress: waiter, date: fixture.date },
      { now: WAITLIST_NOW + index },
    );
  }
  return { holder, hold };
}

test("expiry offers the freed slot to the first waiter, reserves it, and the claim holds it", async () => {
  const fixture = await waitlistFixture();
  try {
    const first = Keypair.random().publicKey();
    const second = Keypair.random().publicKey();
    await holdAndWaitlist(fixture, [first, second]);

    const { expireHolds, holdSlot, SlotTakenError } = await import("../src/services/booking.js");
    expireHolds(fixture.result.db, WAITLIST_NOW + 601, () => {});

    const entries = await listWaitlistForDate(fixture.result.db, fixture.providerProfileId, fixture.date);
    assert.equal(entries[0]!.clientWalletAddress, first);
    assert.equal(entries[0]!.status, "offered");
    assert.equal(entries[0]!.offeredSlotStartsAt, fixture.slotStartsAt);
    assert.ok(entries[0]!.offerExpiresAt! > WAITLIST_NOW + 601);
    assert.equal(entries[1]!.status, "waiting");

    // In-app event for the matched client.
    const events = fixture.result.db.all<{ wallet_address: string; type: string }>(
      (await import("drizzle-orm")).sql`SELECT wallet_address, type FROM waitlist_events`,
    );
    assert.deepEqual(events, [{ wallet_address: first, type: "waitlist-offer" }]);

    // General sale is refused during the first-claim window...
    await assert.rejects(
      () =>
        holdSlot(
          fixture.result.db,
          { providerProfileId: fixture.providerProfileId, clientWalletAddress: second, slotStartsAt: fixture.slotStartsAt },
          { now: WAITLIST_NOW + 602, resolveUsdcAsset: resolveUsdcForWaitlist },
        ),
      SlotTakenError,
    );
    // ...and the matched client claims it.
    const claim = await holdSlot(
      fixture.result.db,
      { providerProfileId: fixture.providerProfileId, clientWalletAddress: first, slotStartsAt: fixture.slotStartsAt },
      { now: WAITLIST_NOW + 603, resolveUsdcAsset: resolveUsdcForWaitlist },
    );
    assert.ok(claim.bookingId);
    const after = await listWaitlistForDate(fixture.result.db, fixture.providerProfileId, fixture.date);
    assert.equal(after[0]!.status, "claimed");
  } finally {
    closeDatabase(fixture.result);
  }
});

test("an unclaimed offer passes to the next waiter; the first waiter is not re-offered the same slot", async () => {
  const fixture = await waitlistFixture();
  try {
    const first = Keypair.random().publicKey();
    const second = Keypair.random().publicKey();
    await holdAndWaitlist(fixture, [first, second]);

    const { expireHolds } = await import("../src/services/booking.js");
    const { WAITLIST_OFFER_WINDOW_SECONDS } = await import("../src/services/waitlist.js");
    expireHolds(fixture.result.db, WAITLIST_NOW + 601, () => {});
    const offerExpiry = WAITLIST_NOW + 601 + WAITLIST_OFFER_WINDOW_SECONDS;
    expireHolds(fixture.result.db, offerExpiry + 1, () => {});

    const entries = await listWaitlistForDate(fixture.result.db, fixture.providerProfileId, fixture.date);
    assert.equal(entries[0]!.status, "waiting", "lapsed offer returns to waiting");
    assert.equal(entries[1]!.status, "offered", "offer passes to the next waiter");
    assert.equal(entries[1]!.clientWalletAddress, second);
  } finally {
    closeDatabase(fixture.result);
  }
});

test("cancellation and decline each offer the freed slot to the waitlist", async () => {
  for (const action of ["cancel", "decline"] as const) {
    const fixture = await waitlistFixture();
    try {
      const waiter = Keypair.random().publicKey();
      const { holder, hold } = await holdAndWaitlist(fixture, [waiter]);
      const booking = await import("../src/services/booking.js");
      if (action === "cancel") {
        await booking.cancelHold(fixture.result.db, hold.bookingId, holder, WAITLIST_NOW + 10);
      } else {
        const profile = fixture.result.db.all<{ wallet_address: string }>(
          (await import("drizzle-orm")).sql`
            SELECT wallet_address FROM provider_profiles WHERE id = ${fixture.providerProfileId}
          `,
        )[0]!;
        await booking.declineHold(fixture.result.db, hold.bookingId, profile.wallet_address, WAITLIST_NOW + 10);
      }
      const entries = await listWaitlistForDate(fixture.result.db, fixture.providerProfileId, fixture.date);
      assert.equal(entries[0]!.status, "offered", `${action} should offer the freed slot`);
      assert.equal(entries[0]!.clientWalletAddress, waiter);
    } finally {
      closeDatabase(fixture.result);
    }
  }
});

test("reopening a closed date offers its slots to the waitlist", async () => {
  const fixture = await waitlistFixture();
  try {
    const waiter = Keypair.random().publicKey();
    const holder = Keypair.random().publicKey();
    const { holdSlot } = await import("../src/services/booking.js");
    await holdSlot(
      fixture.result.db,
      { providerProfileId: fixture.providerProfileId, clientWalletAddress: holder, slotStartsAt: fixture.slotStartsAt },
      { now: WAITLIST_NOW, resolveUsdcAsset: resolveUsdcForWaitlist },
    );
    await joinWaitlist(
      fixture.result.db,
      { providerProfileId: fixture.providerProfileId, clientWalletAddress: waiter, date: fixture.date },
      { now: WAITLIST_NOW },
    );
    // Shop closes then reopens the date; the hold lapses meanwhile, so the
    // reopened slot is free and goes to the waiter first.
    const { closeDate, reopenDate } = await import("../src/services/availability.js");
    const { sql } = await import("drizzle-orm");
    const profile = fixture.result.db.all<{ wallet_address: string }>(
      sql`SELECT wallet_address FROM provider_profiles WHERE id = ${fixture.providerProfileId}`,
    )[0]!;
    await closeDate(fixture.result.db, profile.wallet_address, fixture.date);
    // Lapse the hold without a waitlist match (date still closed).
    const { expireHolds } = await import("../src/services/booking.js");
    expireHolds(fixture.result.db, WAITLIST_NOW + 601, () => {});
    let entries = await listWaitlistForDate(fixture.result.db, fixture.providerProfileId, fixture.date);
    assert.equal(entries[0]!.status, "waiting", "no offer while the date is closed");

    await reopenDate(fixture.result.db, profile.wallet_address, fixture.date, WAITLIST_NOW + 602);
    entries = await listWaitlistForDate(fixture.result.db, fixture.providerProfileId, fixture.date);
    assert.equal(entries[0]!.status, "offered");
    assert.equal(entries[0]!.clientWalletAddress, waiter);
  } finally {
    closeDatabase(fixture.result);
  }
});

test("a waiter who already holds a slot that day, or is at the open-hold cap, is skipped", async () => {
  const fixture = await waitlistFixture();
  try {
    const { replaceFutureSlots } = await import("../src/db/availabilitySlots.js");
    const { holdSlot, expireHolds } = await import("../src/services/booking.js");
    // A second slot the same day, held by the first waiter.
    const otherSlot = fixture.slotStartsAt + 3600;
    await replaceFutureSlots(fixture.result.db, fixture.providerProfileId, [fixture.slotStartsAt, otherSlot], WAITLIST_NOW);
    const busy = Keypair.random().publicKey();
    const next = Keypair.random().publicKey();
    await holdSlot(
      fixture.result.db,
      { providerProfileId: fixture.providerProfileId, clientWalletAddress: busy, slotStartsAt: otherSlot },
      { now: WAITLIST_NOW, resolveUsdcAsset: resolveUsdcForWaitlist },
    );
    await holdAndWaitlist(fixture, [busy, next]);
    // The busy waiter's own hold is still live at matching time if we
    // cancel the fixture hold instead of expiring both.
    const { cancelHold } = await import("../src/services/booking.js");
    const bookings = fixture.result.db.all<{ id: string; client_wallet_address: string }>(
      (await import("drizzle-orm")).sql`SELECT id, client_wallet_address FROM bookings`,
    );
    const fixtureHold = bookings.find((row) => row.client_wallet_address !== busy)!;
    await cancelHold(fixture.result.db, fixtureHold.id, fixtureHold.client_wallet_address, WAITLIST_NOW + 10);
    void expireHolds;
    const entries = await listWaitlistForDate(fixture.result.db, fixture.providerProfileId, fixture.date);
    assert.equal(entries[0]!.status, "waiting", "already holding that day: skipped, keeps place");
    assert.equal(entries[1]!.status, "offered");
    assert.equal(entries[1]!.clientWalletAddress, next);
  } finally {
    closeDatabase(fixture.result);
  }
});

test("two slots freed at once with one waiter offer only the first slot", async () => {
  const fixture = await waitlistFixture();
  try {
    const { replaceFutureSlots } = await import("../src/db/availabilitySlots.js");
    const secondSlot = fixture.slotStartsAt + 3600;
    await replaceFutureSlots(
      fixture.result.db,
      fixture.providerProfileId,
      [fixture.slotStartsAt, secondSlot],
      WAITLIST_NOW,
    );
    const { holdSlot, expireHolds } = await import("../src/services/booking.js");
    for (const startsAt of [fixture.slotStartsAt, secondSlot]) {
      await holdSlot(
        fixture.result.db,
        {
          providerProfileId: fixture.providerProfileId,
          clientWalletAddress: Keypair.random().publicKey(),
          slotStartsAt: startsAt,
        },
        { now: WAITLIST_NOW, resolveUsdcAsset: resolveUsdcForWaitlist },
      );
    }
    const waiter = Keypair.random().publicKey();
    await joinWaitlist(
      fixture.result.db,
      { providerProfileId: fixture.providerProfileId, clientWalletAddress: waiter, date: fixture.date },
      { now: WAITLIST_NOW },
    );
    expireHolds(fixture.result.db, WAITLIST_NOW + 601, () => {});
    const entries = await listWaitlistForDate(fixture.result.db, fixture.providerProfileId, fixture.date);
    assert.equal(entries.length, 1);
    assert.equal(entries[0]!.status, "offered");
    assert.equal(entries[0]!.offeredSlotStartsAt, fixture.slotStartsAt, "first freed slot only");
    // The second slot is general sale: another client can hold it.
    const general = await holdSlot(
      fixture.result.db,
      {
        providerProfileId: fixture.providerProfileId,
        clientWalletAddress: Keypair.random().publicKey(),
        slotStartsAt: secondSlot,
      },
      { now: WAITLIST_NOW + 602, resolveUsdcAsset: resolveUsdcForWaitlist },
    );
    assert.ok(general.bookingId);
  } finally {
    closeDatabase(fixture.result);
  }
});

test("a slot freed minutes before it starts is not offered inside minimum notice", async () => {
  const result = openTestDatabase();
  try {
    const providerProfileId = await seedProviderProfile(result, {
      isApproved: true,
      sessionLengthMinutes: 60,
      minimumNoticeMinutes: 60,
    });
    const { replaceFutureSlots } = await import("../src/db/availabilitySlots.js");
    const slotStartsAt = WAITLIST_NOW + 3600 + 300;
    await replaceFutureSlots(result.db, providerProfileId, [slotStartsAt], WAITLIST_NOW);
    const date = new Date(slotStartsAt * 1000).toISOString().slice(0, 10);
    const { holdSlot, cancelHold } = await import("../src/services/booking.js");
    const holder = Keypair.random().publicKey();
    const hold = await holdSlot(
      result.db,
      { providerProfileId, clientWalletAddress: holder, slotStartsAt },
      { now: WAITLIST_NOW, resolveUsdcAsset: resolveUsdcForWaitlist },
    );
    const waiter = Keypair.random().publicKey();
    await joinWaitlist(result.db, { providerProfileId, clientWalletAddress: waiter, date }, { now: WAITLIST_NOW });
    // Freed with only 55 minutes to start: inside the 60-minute notice, a
    // claim would be refused, so no offer is made.
    await cancelHold(result.db, hold.bookingId, holder, slotStartsAt - 55 * 60);
    const entries = await listWaitlistForDate(result.db, providerProfileId, date);
    assert.equal(entries[0]!.status, "waiting");
  } finally {
    closeDatabase(result);
  }
});

test("leaving under a live offer passes the slot to the next waiter", async () => {
  const fixture = await waitlistFixture();
  try {
    const first = Keypair.random().publicKey();
    const second = Keypair.random().publicKey();
    await holdAndWaitlist(fixture, [first, second]);
    const { expireHolds } = await import("../src/services/booking.js");
    expireHolds(fixture.result.db, WAITLIST_NOW + 601, () => {});

    const { leaveWaitlist } = await import("../src/services/waitlist.js");
    const removed = await leaveWaitlist(
      fixture.result.db,
      fixture.providerProfileId,
      first,
      fixture.date,
      WAITLIST_NOW + 602,
    );
    assert.equal(removed, 1);
    const entries = await listWaitlistForDate(fixture.result.db, fixture.providerProfileId, fixture.date);
    assert.equal(entries.length, 1);
    assert.equal(entries[0]!.clientWalletAddress, second);
    assert.equal(entries[0]!.status, "offered");
  } finally {
    closeDatabase(fixture.result);
  }
});

test("a waiter at the open-hold cap is skipped for the next waiter", async () => {
  const fixture = await waitlistFixture();
  try {
    const { replaceFutureSlots } = await import("../src/db/availabilitySlots.js");
    const { holdSlot, cancelHold } = await import("../src/services/booking.js");
    const capped = Keypair.random().publicKey();
    const next = Keypair.random().publicKey();
    // Three open holds on other days put `capped` at the cap.
    const otherDays = [2, 3, 4].map((days) => WAITLIST_NOW + days * 86400);
    await replaceFutureSlots(
      fixture.result.db,
      fixture.providerProfileId,
      [fixture.slotStartsAt, ...otherDays],
      WAITLIST_NOW,
    );
    for (const startsAt of otherDays) {
      await holdSlot(
        fixture.result.db,
        { providerProfileId: fixture.providerProfileId, clientWalletAddress: capped, slotStartsAt: startsAt },
        { now: WAITLIST_NOW, resolveUsdcAsset: resolveUsdcForWaitlist },
      );
    }
    const { holder, hold } = await holdAndWaitlist(fixture, [capped, next]);
    await cancelHold(fixture.result.db, hold.bookingId, holder, WAITLIST_NOW + 10);
    const entries = await listWaitlistForDate(fixture.result.db, fixture.providerProfileId, fixture.date);
    assert.equal(entries[0]!.status, "waiting");
    assert.equal(entries[1]!.status, "offered");
    assert.equal(entries[1]!.clientWalletAddress, next);
  } finally {
    closeDatabase(fixture.result);
  }
});

test("an offer expiring while the client completes the hold passes on first", async () => {
  const fixture = await waitlistFixture();
  try {
    const first = Keypair.random().publicKey();
    const second = Keypair.random().publicKey();
    await holdAndWaitlist(fixture, [first, second]);
    const { expireHolds, holdSlot, SlotTakenError } = await import("../src/services/booking.js");
    const { WAITLIST_OFFER_WINDOW_SECONDS } = await import("../src/services/waitlist.js");
    expireHolds(fixture.result.db, WAITLIST_NOW + 601, () => {});
    const afterOffer = WAITLIST_NOW + 601 + WAITLIST_OFFER_WINDOW_SECONDS + 1;
    // No expiry tick runs; the late hold attempt itself decides by the
    // clock: the offer has lapsed and passed to the second waiter.
    await assert.rejects(
      () =>
        holdSlot(
          fixture.result.db,
          { providerProfileId: fixture.providerProfileId, clientWalletAddress: first, slotStartsAt: fixture.slotStartsAt },
          { now: afterOffer, resolveUsdcAsset: resolveUsdcForWaitlist },
        ),
      SlotTakenError,
    );
    const entries = await listWaitlistForDate(fixture.result.db, fixture.providerProfileId, fixture.date);
    assert.equal(entries[1]!.status, "offered");
    assert.equal(entries[1]!.clientWalletAddress, second);
  } finally {
    closeDatabase(fixture.result);
  }
});
