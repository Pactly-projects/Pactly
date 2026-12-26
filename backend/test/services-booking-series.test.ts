/**
 * Issue #347: weekly booking series. Covers the clean eight-week series,
 * conflicts on a closed date and an already-taken slot (naming the dates and
 * inserting nothing), DST-spanning recurrence (same local wall clock), the
 * one-hold wallet cap, expiry releasing every occurrence, the booking-window
 * and contract deadline-horizon refusals, and the native `create_bookings`
 * path with the reconciler confirming each occurrence individually.
 */
import "./testConfigEnv.js";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import assert from "node:assert/strict";
import { Account, Keypair, Networks, StrKey, rpc, xdr, SorobanDataBuilder } from "@stellar/stellar-sdk";

import {
  SeriesConflictError,
  SeriesLockUnsupportedError,
  TooManyHoldsError,
  BookingHoldExpiredError,
  expireHolds,
  getBookingSeries,
  holdSeries,
  holdSlot,
  lockSeries,
} from "../src/services/booking.js";
import { weeklyOccurrenceStarts, zonedClock } from "../src/services/timezone.js";
import { insertClosedDate, utcDateFor } from "../src/db/closedDates.js";
import { replaceFutureSlots } from "../src/db/availabilitySlots.js";
import { countPendingHoldsForWallet, getBookingById } from "../src/db/bookings.js";
import { getBookingSeriesById, listSeriesOccurrences } from "../src/db/bookingSeries.js";
import { createBookings, type ChainCallDeps } from "../src/chain/client.js";
import { runNativeReconcilerOnce } from "../src/chain/reconciler.js";
import { closeDatabase, openTestDatabase, seedProviderProfile } from "./helpers.js";

const FAKE_USDC = { contractId: StrKey.encodeContract(randomBytes(32)) };
const resolveUsdcAsset = async () => FAKE_USDC;

function publishSlots(result: ReturnType<typeof openTestDatabase>, providerProfileId: string, slots: number[], now: number) {
  return replaceFutureSlots(result.db, providerProfileId, slots, now);
}

test("a clean eight-week series stores one series row and eight ordinary bookings with their own amounts", async () => {
  const result = openTestDatabase();
  try {
    const providerProfileId = await seedProviderProfile(result, {
      isApproved: true,
      priceAmount: "10000000",
      depositRateBps: 2000,
      cancellationWindowHours: 24,
    });
    const now = 1_000_000;
    const first = now + 3600;
    const slots = weeklyOccurrenceStarts(first, 8, "UTC");
    await publishSlots(result, providerProfileId, slots, now);
    const clientWalletAddress = Keypair.random().publicKey();

    const hold = await holdSeries(
      result.db,
      { providerProfileId, clientWalletAddress, slotStartsAt: first, occurrenceCount: 8 },
      { now, resolveUsdcAsset },
    );

    assert.equal(hold.seriesId, hold.id);
    assert.equal(hold.state, "held");
    assert.equal(hold.occurrences.length, 8);
    assert.equal(hold.bookingIds.length, 8);

    const series = await getBookingSeriesById(result.db, hold.seriesId);
    assert.ok(series);
    assert.equal(series.state, "held");
    assert.equal(series.clientWalletAddress, clientWalletAddress);
    assert.equal(series.providerProfileId, providerProfileId);
    assert.equal(series.intervalWeeks, 1);
    assert.equal(series.occurrenceCount, 8);
    assert.equal(series.firstStartsAt, first);
    assert.equal(series.holdExpiresAt, now + 600);

    const rows = await listSeriesOccurrences(result.db, hold.seriesId);
    assert.equal(rows.length, 8);
    const expectedDeposit = "2000000";
    const expectedBalance = "8000000";
    rows.forEach(({ booking, slotStartsAt }, index) => {
      assert.equal(booking.seriesId, hold.seriesId);
      assert.equal(slotStartsAt, slots[index]);
      assert.equal(booking.depositAmount, expectedDeposit);
      assert.equal(booking.balanceAmount, expectedBalance);
      assert.equal(booking.cancelDeadline, slots[index]! - 24 * 3600);
      assert.equal(booking.holdExpiresAt, now + 600);
      assert.equal(booking.escrowState, null);
      assert.equal(booking.tokenAddress, FAKE_USDC.contractId);
    });
    assert.deepEqual(hold.occurrences.map((occurrence) => occurrence.cancelDeadline), slots.map((start) => start - 24 * 3600));

    assert.equal(await countPendingHoldsForWallet(result.db, clientWalletAddress, now), 1);

    const view = await getBookingSeries(result.db, hold.seriesId, clientWalletAddress, now);
    assert.equal(view.occurrences.length, 8);
    assert.ok(view.occurrences.every((occurrence) => occurrence.state === "held"));
  } finally {
    closeDatabase(result);
  }
});

test("a conflict in week five refuses the whole series, names the date, and inserts nothing", async () => {
  const result = openTestDatabase();
  try {
    const providerProfileId = await seedProviderProfile(result, { isApproved: true });
    const now = 1_000_000;
    const first = now + 3600;
    const slots = weeklyOccurrenceStarts(first, 8, "UTC");
    await publishSlots(result, providerProfileId, slots, now);
    const conflictDate = utcDateFor(slots[4]!);
    await insertClosedDate(result.db, providerProfileId, conflictDate);

    await assert.rejects(
      () =>
        holdSeries(
          result.db,
          {
            providerProfileId,
            clientWalletAddress: Keypair.random().publicKey(),
            slotStartsAt: first,
            occurrenceCount: 8,
          },
          { now, resolveUsdcAsset },
        ),
      (error: unknown) => {
        assert.ok(error instanceof SeriesConflictError);
        assert.ok(error.dates.includes(conflictDate));
        assert.ok(error.conflicts.some((conflict) => conflict.date === conflictDate && conflict.reason === "closed"));
        assert.match(error.message, new RegExp(conflictDate));
        return true;
      },
    );

    const seriesCount = (result.sqlite.prepare("SELECT COUNT(*) AS n FROM booking_series").get() as { n: number }).n;
    const bookingCount = (result.sqlite.prepare("SELECT COUNT(*) AS n FROM bookings").get() as { n: number }).n;
    assert.equal(seriesCount, 0);
    assert.equal(bookingCount, 0);
  } finally {
    closeDatabase(result);
  }
});

test("a taken slot in week five refuses the whole series and names that date", async () => {
  const result = openTestDatabase();
  try {
    const providerProfileId = await seedProviderProfile(result, { isApproved: true });
    const now = 1_000_000;
    const first = now + 3600;
    const slots = weeklyOccurrenceStarts(first, 8, "UTC");
    await publishSlots(result, providerProfileId, slots, now);

    const otherWallet = Keypair.random().publicKey();
    await holdSlot(
      result.db,
      { providerProfileId, clientWalletAddress: otherWallet, slotStartsAt: slots[4]! },
      { now, resolveUsdcAsset },
    );

    const conflictDate = utcDateFor(slots[4]!);
    await assert.rejects(
      () =>
        holdSeries(
          result.db,
          {
            providerProfileId,
            clientWalletAddress: Keypair.random().publicKey(),
            slotStartsAt: first,
            occurrenceCount: 8,
          },
          { now, resolveUsdcAsset },
        ),
      (error: unknown) => {
        assert.ok(error instanceof SeriesConflictError);
        assert.ok(error.dates.includes(conflictDate));
        assert.ok(error.conflicts.some((conflict) => conflict.date === conflictDate && conflict.reason === "taken"));
        return true;
      },
    );

    const seriesCount = (result.sqlite.prepare("SELECT COUNT(*) AS n FROM booking_series").get() as { n: number }).n;
    const bookingCount = (result.sqlite.prepare("SELECT COUNT(*) AS n FROM bookings").get() as { n: number }).n;
    assert.equal(seriesCount, 0);
    assert.equal(bookingCount, 1, "the other client's existing hold is the only booking row");
  } finally {
    closeDatabase(result);
  }
});

test("a series spanning a daylight saving change keeps the shop's local start time", async () => {
  const result = openTestDatabase();
  try {
    const timeZone = "America/New_York";
    // 2026-03-01 15:00 EST -> 2026-03-08 15:00 EDT (US DST starts 2026-03-08).
    const first = Date.UTC(2026, 2, 1, 20, 0, 0) / 1000;
    const slots = weeklyOccurrenceStarts(first, 4, timeZone);
    assert.equal(slots[1]! - slots[0]!, 7 * 86400 - 3600, "spring-forward week is one hour shorter in UTC");
    assert.equal(slots[2]! - slots[1]!, 7 * 86400);
    assert.equal(zonedClock(slots[0]!, timeZone).minuteOfDay, 15 * 60);
    assert.equal(zonedClock(slots[1]!, timeZone).minuteOfDay, 15 * 60, "local 15:00 survives the clock change");

    const providerProfileId = await seedProviderProfile(result, { isApproved: true, timeZone });
    const now = first - 3600;
    await publishSlots(result, providerProfileId, slots, now);
    const hold = await holdSeries(
      result.db,
      {
        providerProfileId,
        clientWalletAddress: Keypair.random().publicKey(),
        slotStartsAt: first,
        occurrenceCount: 4,
      },
      { now, resolveUsdcAsset },
    );

    assert.deepEqual(hold.occurrences.map((occurrence) => occurrence.slotStartsAt), slots);
    assert.equal(hold.timezone, timeZone);
    assert.ok(hold.occurrences[1]!.slotStartsAt < first + 7 * 86400, "week two is not a fixed 604800 seconds after week one");
  } finally {
    closeDatabase(result);
  }
});

test("a wallet with two single holds can open an eight-occurrence series, which counts as its third hold", async () => {
  const result = openTestDatabase();
  try {
    const providerProfileId = await seedProviderProfile(result, { isApproved: true });
    const now = 1_000_000;
    const singleA = now + 3600;
    const singleB = now + 7200;
    const singleC = now + 10_000;
    const firstSeriesSlot = now + 3 * 86400;
    const seriesSlots = weeklyOccurrenceStarts(firstSeriesSlot, 8, "UTC");
    await publishSlots(result, providerProfileId, [singleA, singleB, singleC, ...seriesSlots], now);
    const wallet = Keypair.random().publicKey();

    await holdSlot(result.db, { providerProfileId, clientWalletAddress: wallet, slotStartsAt: singleA }, { now, resolveUsdcAsset });
    await holdSlot(result.db, { providerProfileId, clientWalletAddress: wallet, slotStartsAt: singleB }, { now, resolveUsdcAsset });

    const seriesHold = await holdSeries(
      result.db,
      {
        providerProfileId,
        clientWalletAddress: wallet,
        slotStartsAt: firstSeriesSlot,
        occurrenceCount: 8,
      },
      { now, resolveUsdcAsset },
    );
    assert.equal(seriesHold.occurrences.length, 8);
    assert.equal(await countPendingHoldsForWallet(result.db, wallet, now), 3);

    await assert.rejects(
      () => holdSlot(result.db, { providerProfileId, clientWalletAddress: wallet, slotStartsAt: singleC }, { now, resolveUsdcAsset }),
      TooManyHoldsError,
    );
  } finally {
    closeDatabase(result);
  }
});

test("hold expiry frees every slot of the series together and marks the series expired", async () => {
  const result = openTestDatabase();
  try {
    const providerProfileId = await seedProviderProfile(result, { isApproved: true });
    const now = 1_000_000;
    const first = now + 3600;
    const slots = weeklyOccurrenceStarts(first, 4, "UTC");
    await publishSlots(result, providerProfileId, slots, now);
    const clientWalletAddress = Keypair.random().publicKey();
    const hold = await holdSeries(
      result.db,
      { providerProfileId, clientWalletAddress, slotStartsAt: first, occurrenceCount: 4 },
      { now, resolveUsdcAsset },
    );

    const expiry = hold.holdExpiresAt;
    assert.ok(hold.occurrences.every((occurrence) => occurrence.holdExpiresAt === expiry));

    const afterExpiry = expiry + 1;
    expireHolds(result.db, afterExpiry, () => {});
    const series = await getBookingSeriesById(result.db, hold.seriesId);
    assert.equal(series?.state, "expired");

    const view = await getBookingSeries(result.db, hold.seriesId, clientWalletAddress, afterExpiry);
    assert.equal(view.state, "expired");
    assert.ok(view.occurrences.every((occurrence) => occurrence.state === "expired"));

    for (const slot of slots) {
      await holdSlot(
        result.db,
        { providerProfileId, clientWalletAddress: Keypair.random().publicKey(), slotStartsAt: slot },
        { now: afterExpiry, resolveUsdcAsset },
      );
    }
  } finally {
    closeDatabase(result);
  }
});

test("a series with occurrences beyond max_booking_days_ahead or the contract deadline horizon is refused", async () => {
  const result = openTestDatabase();
  try {
    const now = 1_000_000;
    const first = now + 3600;
    const slots = weeklyOccurrenceStarts(first, 8, "UTC");
    const limitedProvider = await seedProviderProfile(result, {
      isApproved: true,
      maxBookingDaysAhead: 30,
    });
    await publishSlots(result, limitedProvider, slots, now);
    await assert.rejects(
      () =>
        holdSeries(
          result.db,
          {
            providerProfileId: limitedProvider,
            clientWalletAddress: Keypair.random().publicKey(),
            slotStartsAt: first,
            occurrenceCount: 8,
          },
          { now, resolveUsdcAsset },
        ),
      (error: unknown) => {
        assert.ok(error instanceof SeriesConflictError);
        assert.ok(error.conflicts.length > 0);
        assert.ok(error.conflicts.every((conflict) => conflict.reason === "booking_window"));
        return true;
      },
    );

    const horizonProvider = await seedProviderProfile(result, {
      isApproved: true,
      cancellationWindowHours: 0,
    });
    const farFirst = now + 88 * 86400;
    const farSlots = weeklyOccurrenceStarts(farFirst, 4, "UTC");
    await publishSlots(result, horizonProvider, farSlots, now);
    await assert.rejects(
      () =>
        holdSeries(
          result.db,
          {
            providerProfileId: horizonProvider,
            clientWalletAddress: Keypair.random().publicKey(),
            slotStartsAt: farFirst,
            occurrenceCount: 4,
          },
          { now, resolveUsdcAsset },
        ),
      (error: unknown) => {
        assert.ok(error instanceof SeriesConflictError);
        assert.ok(error.conflicts.some((conflict) => conflict.reason === "deadline_horizon"));
        assert.ok(error.dates.includes(utcDateFor(farSlots[1]!)));
        return true;
      },
    );
  } finally {
    closeDatabase(result);
  }
});

test("Trustless Work series lock is refused with a clear code and creates no partial escrow", async () => {
  const result = openTestDatabase();
  try {
    const providerProfileId = await seedProviderProfile(result, { isApproved: true });
    const now = 1_000_000;
    const first = now + 3600;
    const slots = weeklyOccurrenceStarts(first, 4, "UTC");
    await publishSlots(result, providerProfileId, slots, now);
    const clientWalletAddress = Keypair.random().publicKey();
    const hold = await holdSeries(
      result.db,
      { providerProfileId, clientWalletAddress, slotStartsAt: first, occurrenceCount: 4 },
      { now, resolveUsdcAsset },
    );

    await assert.rejects(
      () => lockSeries(result.db, hold.seriesId, clientWalletAddress, { now, escrowProvider: "trustless-work" }),
      (error: unknown) => {
        assert.ok(error instanceof SeriesLockUnsupportedError);
        assert.equal(error.code, "SERIES_LOCK_UNSUPPORTED");
        return true;
      },
    );
    const rows = await listSeriesOccurrences(result.db, hold.seriesId);
    assert.ok(rows.every(({ booking }) => booking.escrowContractId === null));
    assert.equal((await getBookingSeriesById(result.db, hold.seriesId))?.state, "held");
  } finally {
    closeDatabase(result);
  }
});

function simulationSuccess(): rpc.Api.SimulateTransactionResponse {
  return {
    id: "1",
    latestLedger: 100,
    events: [],
    _parsed: true,
    transactionData: new SorobanDataBuilder(),
    minResourceFee: "100",
    result: { auth: [], retval: xdr.ScVal.scvVoid() },
  } as rpc.Api.SimulateTransactionResponse;
}

test("one native create_bookings signature locks every occurrence, and the reconciler confirms each occurrence from Locked", async () => {
  const result = openTestDatabase();
  try {
    const providerWallet = Keypair.random().publicKey();
    const clientKeypair = Keypair.random();
    const clientWalletAddress = clientKeypair.publicKey();
    const providerProfileId = await seedProviderProfile(result, {
      isApproved: true,
      walletAddress: providerWallet,
      priceAmount: "10000000",
      depositRateBps: 2000,
      cancellationWindowHours: 24,
    });
    const now = 1_000_000;
    const first = now + 3600;
    const slots = weeklyOccurrenceStarts(first, 8, "UTC");
    await publishSlots(result, providerProfileId, slots, now);
    const hold = await holdSeries(
      result.db,
      { providerProfileId, clientWalletAddress, slotStartsAt: first, occurrenceCount: 8 },
      { now, resolveUsdcAsset },
    );

    const nativeContractId = StrKey.encodeContract(randomBytes(32));
    const txHash = "ab".repeat(32);
    let createCalls = 0;
    let capturedArgs: Parameters<typeof createBookings>[0] | undefined;
    let simulateCalls = 0;
    let sendCalls = 0;
    const chainDeps: Partial<ChainCallDeps> = {
      contractId: nativeContractId,
      networkPassphrase: Networks.TESTNET,
      getAccount: async (publicKey) => new Account(publicKey, "100"),
      simulate: async (tx) => {
        simulateCalls += 1;
        assert.equal(tx.operations.length, 1, "one transaction operation carries the whole series");
        return simulationSuccess();
      },
      send: async () => {
        sendCalls += 1;
        return { status: "PENDING", hash: txHash } as rpc.Api.SendTransactionResponse;
      },
      waitForTransaction: async () =>
        ({ status: rpc.Api.GetTransactionStatus.SUCCESS }) as rpc.Api.GetTransactionResponse,
    };

    const locked = await lockSeries(result.db, hold.seriesId, clientWalletAddress, {
      now,
      escrowProvider: "native",
      nativeContractId,
      signer: clientKeypair,
      chainDeps,
      createBookings: async (args, signer, overrides) => {
        createCalls += 1;
        capturedArgs = args;
        return createBookings(args, signer, overrides);
      },
    });

    assert.equal(createCalls, 1, "exactly one create_bookings invocation");
    assert.equal(simulateCalls, 1);
    assert.equal(sendCalls, 1);
    assert.equal(capturedArgs?.client, clientWalletAddress);
    assert.equal(capturedArgs?.items.length, 8);
    assert.deepEqual(capturedArgs?.items.map((item) => item.bookingId), hold.bookingIds);
    assert.equal(locked.txHash, txHash);
    assert.equal(locked.state, "locked");

    const rows = await listSeriesOccurrences(result.db, hold.seriesId);
    assert.ok(rows.every(({ booking }) => booking.escrowContractId === nativeContractId));
    assert.ok(rows.every(({ booking }) => booking.escrowState === null), "escrow state still waits for chain evidence");
    assert.equal((await getBookingSeriesById(result.db, hold.seriesId))?.state, "locked");

    const reconcileResult = await runNativeReconcilerOnce({
      db: result.db,
      nativeContractId,
      now,
      readBookings: async (bookingIds) => {
        const reads = new Map();
        for (const bookingId of bookingIds) {
          const row = rows.find(({ booking }) => booking.id === bookingId)!;
          reads.set(bookingId, {
            status: "found" as const,
            booking: {
              client: clientWalletAddress,
              professional: providerWallet,
              token: row.booking.tokenAddress,
              amount: row.booking.depositAmount,
              cancelDeadline: row.booking.cancelDeadline,
              state: "Locked" as const,
            },
          });
        }
        return reads;
      },
    });
    assert.equal(reconcileResult.applied, 8);
    assert.equal(reconcileResult.anomalies, 0);
    for (const bookingId of hold.bookingIds) {
      assert.equal((await getBookingById(result.db, bookingId))?.escrowState, "locked");
    }
    const view = await getBookingSeries(result.db, hold.seriesId, clientWalletAddress, now);
    assert.equal(view.state, "locked");
    assert.ok(view.occurrences.every((occurrence) => occurrence.state === "locked"));
  } finally {
    closeDatabase(result);
  }
});

test("an expired series cannot be locked", async () => {
  const result = openTestDatabase();
  try {
    const providerProfileId = await seedProviderProfile(result, { isApproved: true });
    const now = 1_000_000;
    const first = now + 3600;
    const slots = weeklyOccurrenceStarts(first, 2, "UTC");
    await publishSlots(result, providerProfileId, slots, now);
    const clientKeypair = Keypair.random();
    const hold = await holdSeries(
      result.db,
      { providerProfileId, clientWalletAddress: clientKeypair.publicKey(), slotStartsAt: first, occurrenceCount: 2 },
      { now, resolveUsdcAsset },
    );

    await assert.rejects(
      () =>
        lockSeries(result.db, hold.seriesId, clientKeypair.publicKey(), {
          now: hold.holdExpiresAt + 1,
          escrowProvider: "native",
          nativeContractId: StrKey.encodeContract(randomBytes(32)),
          signer: clientKeypair,
          createBookings: async () => {
            throw new Error("createBookings should not have been called");
          },
        }),
      BookingHoldExpiredError,
    );
  } finally {
    closeDatabase(result);
  }
});
