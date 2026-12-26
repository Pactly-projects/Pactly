import "./testConfigEnv.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { Keypair } from "@stellar/stellar-sdk";

import { createFakeClock } from "../src/clock.js";
import {
  buildReleaseMailto,
  getBookingView,
  holdSlot,
  isBookingCancelled,
  listBookingsForClient,
  listBookingsForProvider,
  silenceClientReminder,
} from "../src/services/booking.js";
import { updateProviderRules } from "../src/services/profile.js";
import { replaceFutureSlots } from "../src/db/availabilitySlots.js";
import {
  getBookingById,
  markClientReminderShown,
  markProviderReminderShown,
  updateEscrowStateSync,
} from "../src/db/bookings.js";
import { closeDatabase, openTestDatabase, seedProviderProfile } from "./helpers.js";

const FAKE_USDC_DEPS = { resolveUsdcAsset: async () => ({ contractId: "CUSDCFAKE00000000000000000000000000000000000000000" }) };
const NOW = 1_700_000_000;

test("Issue #153: do not remind anyone about a booking that was cancelled", async () => {
  const result = openTestDatabase();
  try {
    const clock = createFakeClock(NOW * 1000);
    const providerWallet = Keypair.random().publicKey();
    const clientWallet = Keypair.random().publicKey();
    const providerProfileId = await seedProviderProfile(result, { isApproved: true, walletAddress: providerWallet });
    const slotStartsAt = clock.nowSeconds() + 3600; // 1 hour out (within 24h)
    await replaceFutureSlots(result.db, providerProfileId, [slotStartsAt], clock.nowSeconds(), null, clock);

    const hold = await holdSlot(
      result.db,
      { providerProfileId, clientWalletAddress: clientWallet, slotStartsAt, clientEmail: "client@example.com" },
      { clock, resolveUsdcAsset: FAKE_USDC_DEPS.resolveUsdcAsset },
    );
    // Lock deposit
    updateEscrowStateSync(result.db, hold.bookingId, "locked");

    // Cancelled after the lock: the escrow sends the deposit back
    updateEscrowStateSync(result.db, hold.bookingId, "refunded");

    const bookingRow = await getBookingById(result.db, hold.bookingId);
    assert.ok(bookingRow);
    assert.equal(isBookingCancelled(bookingRow), true);

    clock.advanceSeconds(20);

    // Client view shows noFurtherReminder is true, and reminderShown is false
    const view = await getBookingView(result.db, hold.bookingId, clientWallet, clock.nowSeconds());
    assert.equal(view.noFurtherReminder, true);
    assert.equal(view.reminderShown, false);

    // List bookings for client: reminder is not shown
    const clientBookings = await listBookingsForClient(result.db, clientWallet, clock.nowSeconds());
    assert.equal(clientBookings.length, 1);
    assert.equal(clientBookings[0]!.noFurtherReminder, true);

    // List bookings for provider: reminder is not shown
    const providerBookings = await listBookingsForProvider(result.db, providerWallet, clock.nowSeconds());
    assert.equal(providerBookings.length, 1);
    assert.equal(providerBookings[0]!.noFurtherReminder, true);

    const bookingAfter = await getBookingById(result.db, hold.bookingId);
    assert.equal(bookingAfter?.clientReminderShownAt, null);
    assert.equal(bookingAfter?.providerReminderShownAt, null);
  } finally {
    closeDatabase(result);
  }
});

test("Issue #153: returned deposit is treated as cancelled and reminder already sent stays sent", async () => {
  const result = openTestDatabase();
  try {
    const clock = createFakeClock(NOW * 1000);
    const providerWallet = Keypair.random().publicKey();
    const clientWallet = Keypair.random().publicKey();
    const providerProfileId = await seedProviderProfile(result, { isApproved: true, walletAddress: providerWallet });
    const slotStartsAt = clock.nowSeconds() + 3600;
    await replaceFutureSlots(result.db, providerProfileId, [slotStartsAt], clock.nowSeconds(), null, clock);

    const hold = await holdSlot(
      result.db,
      { providerProfileId, clientWalletAddress: clientWallet, slotStartsAt },
      { clock, resolveUsdcAsset: FAKE_USDC_DEPS.resolveUsdcAsset },
    );
    updateEscrowStateSync(result.db, hold.bookingId, "locked");

    // Client reminder previously sent
    const sentAt = clock.nowSeconds() - 100;
    await markClientReminderShown(result.db, hold.bookingId, sentAt);

    // Refunded escrow (returned deposit)
    updateEscrowStateSync(result.db, hold.bookingId, "refunded");

    const view = await getBookingView(result.db, hold.bookingId, clientWallet, clock.nowSeconds());
    assert.equal(view.noFurtherReminder, true);
    assert.equal(view.reminderShown, false);

    const booking = await getBookingById(result.db, hold.bookingId);
    assert.equal(booking?.clientReminderShownAt, sentAt, "reminder already sent stays sent");
  } finally {
    closeDatabase(result);
  }
});

test("Issue #152: client can silence reminder on one booking", async () => {
  const result = openTestDatabase();
  try {
    const clock = createFakeClock(NOW * 1000);
    const providerWallet = Keypair.random().publicKey();
    const clientWallet = Keypair.random().publicKey();
    const otherClientWallet = Keypair.random().publicKey();
    const providerProfileId = await seedProviderProfile(result, { isApproved: true, walletAddress: providerWallet });
    const slotStartsAt = clock.nowSeconds() + 3600;
    await replaceFutureSlots(result.db, providerProfileId, [slotStartsAt], clock.nowSeconds(), null, clock);

    const hold = await holdSlot(
      result.db,
      { providerProfileId, clientWalletAddress: clientWallet, slotStartsAt },
      { clock, resolveUsdcAsset: FAKE_USDC_DEPS.resolveUsdcAsset },
    );
    updateEscrowStateSync(result.db, hold.bookingId, "locked");

    // Other client cannot silence it
    await assert.rejects(
      () => silenceClientReminder(result.db, hold.bookingId, otherClientWallet, true),
      /No booking was found/,
    );

    // Client silences reminder
    await silenceClientReminder(result.db, hold.bookingId, clientWallet, true);
    const booking = await getBookingById(result.db, hold.bookingId);
    assert.equal(Boolean(booking?.clientReminderSilenced), true);

    clock.advanceSeconds(10);

    // Client view does not show reminder
    const view = await getBookingView(result.db, hold.bookingId, clientWallet, clock.nowSeconds());
    assert.equal(view.reminderShown, false);
    assert.equal(view.clientReminderSilenced, true);

    // List bookings for client does not mark client reminder
    await listBookingsForClient(result.db, clientWallet, clock.nowSeconds());
    const bookingAfterClient = await getBookingById(result.db, hold.bookingId);
    assert.equal(bookingAfterClient?.clientReminderShownAt, null);

    // Shop reminder is UNCHANGED and still sends
    await listBookingsForProvider(result.db, providerWallet, clock.nowSeconds());
    const bookingAfterShop = await getBookingById(result.db, hold.bookingId);
    assert.equal(bookingAfterShop?.providerReminderShownAt, clock.nowSeconds());
  } finally {
    closeDatabase(result);
  }
});

test("Issue #151: shop can use same-morning reminder instead of day-before", async () => {
  const result = openTestDatabase();
  try {
    const providerWallet = Keypair.random().publicKey();
    const clientWallet = Keypair.random().publicKey();
    const providerProfileId = await seedProviderProfile(result, { isApproved: true, walletAddress: providerWallet });

    // Switch shop rule to same-morning
    await updateProviderRules(result.db, providerWallet, {
      priceAmount: "10000000",
      depositRateBps: 2000,
      cancellationWindowHours: 24,
      reminderTiming: "same-morning",
    });

    // Slot is tomorrow at 10:00 UTC (2026-06-15T10:00:00Z, epoch 1781517600)
    const slotStartsAt = 1781517600;
    const clock = createFakeClock((slotStartsAt - 24 * 3600) * 1000);
    await replaceFutureSlots(result.db, providerProfileId, [slotStartsAt], clock.nowSeconds(), null, clock);

    const hold = await holdSlot(
      result.db,
      { providerProfileId, clientWalletAddress: clientWallet, slotStartsAt },
      { clock, resolveUsdcAsset: FAKE_USDC_DEPS.resolveUsdcAsset },
    );
    updateEscrowStateSync(result.db, hold.bookingId, "locked");

    // 1. Day before (2026-06-14T10:00:00Z, 24h before): same-morning reminder should NOT trigger
    await listBookingsForProvider(result.db, providerWallet, clock.nowSeconds());
    let row = await getBookingById(result.db, hold.bookingId);
    assert.equal(row?.providerReminderShownAt, null, "day before does not trigger same-morning reminder");

    // 2. Advance fake clock to morning of appointment (2026-06-15T08:00:00Z, 2h before slot): triggers
    clock.advanceSeconds(22 * 3600);
    const morningNow = clock.nowSeconds();
    await listBookingsForProvider(result.db, providerWallet, morningNow);
    row = await getBookingById(result.db, hold.bookingId);
    assert.equal(row?.providerReminderShownAt, morningNow, "morning of appointment triggers reminder");

    // 3. Choice changed or re-run: booking that already had reminder sent is not sent a second one
    clock.advanceSeconds(300);
    await listBookingsForProvider(result.db, providerWallet, clock.nowSeconds());
    row = await getBookingById(result.db, hold.bookingId);
    assert.equal(row?.providerReminderShownAt, morningNow, "reminder stays at original sent timestamp");
  } finally {
    closeDatabase(result);
  }
});

test("Issue #150: buildReleaseMailto with one-off recipient uses typed address without altering client email", () => {
  const result = buildReleaseMailto({
    escrowState: "released",
    clientEmail: "stored@example.com",
    oneOffRecipient: "typed@example.com",
    shopName: "Demo Shop",
    slotStartsAt: NOW,
    proofUrl: "https://pactly.example/proof/123",
  });

  assert.ok(result);
  assert.ok(result.startsWith("mailto:typed@example.com"));
  assert.ok(!result.includes("stored@example.com"));

  // Blank one-off falls back to stored clientEmail
  const fallback = buildReleaseMailto({
    escrowState: "released",
    clientEmail: "stored@example.com",
    oneOffRecipient: "   ",
    shopName: "Demo Shop",
    slotStartsAt: NOW,
    proofUrl: "https://pactly.example/proof/123",
  });
  assert.ok(fallback?.startsWith("mailto:stored@example.com"));

  // Invalid email is refused
  const invalid = buildReleaseMailto({
    escrowState: "released",
    clientEmail: "stored@example.com",
    oneOffRecipient: "not-an-email",
    shopName: "Demo Shop",
    slotStartsAt: NOW,
    proofUrl: "https://pactly.example/proof/123",
  });
  assert.equal(invalid, undefined);
});
