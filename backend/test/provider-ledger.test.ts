/**
 * Issue #355: the append-only provider earnings ledger. Each lifecycle path
 * writes exactly one entry in the same transaction as its state change,
 * replaying a reconciler batch or the backfill writes nothing new, sums use
 * BigInt, the week totals read from the ledger, and GET /me/provider/ledger
 * pages by cursor within the caller's own shop.
 */
import "./testConfigEnv.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import {
  Asset,
  BASE_FEE,
  Keypair,
  Operation,
  StrKey,
  TransactionBuilder,
} from "@stellar/stellar-sdk";
import type { EscrowSummary, SingleReleaseEscrowSnapshot } from "@trustless-work/escrow-js";

import { config } from "../src/config.js";
import { processEvent } from "../src/chain/event-worker.js";
import {
  correctInPersonBalanceOnce,
  getBookingById,
  markBalancePaidCashIfUnpaid,
  markBalancePaidPlatform,
  recordInPersonBalance,
  updateEscrowContractId,
  updateEscrowStateSync,
  type BookingRow,
} from "../src/db/bookings.js";
import { insertCashOut } from "../src/db/cashOuts.js";
import { recordEscrowDisputeResolution } from "../src/db/escrowDisputeResolutions.js";
import {
  appendProviderLedgerEntrySync,
  listAllProviderLedgerEntriesSync,
} from "../src/db/providerLedger.js";
import { processedEvents } from "../src/db/schema.js";
import { processEscrowRow } from "../src/escrow/trustless-work/reconciler.js";
import { submitCashOut } from "../src/services/cashOut.js";
import {
  backfillProviderLedger,
  getProviderDepositTotalsFromLedger,
  getProviderLedgerBalances,
  InvalidLedgerQueryError,
  listProviderLedger,
  writeCashOutFailedSync,
} from "../src/services/providerLedger.js";
import { NotAProviderError } from "../src/services/errors.js";
import {
  closeDatabase,
  fakeChainEvent,
  openTestDatabase,
  randomBookingId,
  seedBooking,
  seedProviderProfile,
} from "./helpers.js";

function fakeAddress(): string {
  return Keypair.random().publicKey();
}
function fakeContractId(): string {
  return StrKey.encodeContract(randomBytes(32));
}

// ---------------------------------------------------------------------------
// Chain event worker
// ---------------------------------------------------------------------------

test("chain events append one signed entry per movement and a replay writes none", async () => {
  const result = openTestDatabase();
  try {
    const providerProfileId = await seedProviderProfile(result, { walletAddress: "GLEDGERWALLET1" });
    const released = await seedBooking(result, { providerProfileId, depositAmount: "1000000" });
    const forfeited = await seedBooking(result, { providerProfileId, depositAmount: "2000000" });
    const refunded = await seedBooking(result, { providerProfileId, depositAmount: "3000000" });
    const locked = await seedBooking(result, { providerProfileId, depositAmount: "4000000" });

    assert.equal(await processEvent(result.db, fakeChainEvent({ bookingId: released, eventType: "released" })), "applied");
    // Replaying the exact same event changes nothing and appends no second row.
    assert.equal(await processEvent(result.db, fakeChainEvent({ bookingId: released, eventType: "released" })), "duplicate");
    assert.equal(await processEvent(result.db, fakeChainEvent({ bookingId: forfeited, eventType: "forfeited" })), "applied");
    assert.equal(await processEvent(result.db, fakeChainEvent({ bookingId: refunded, eventType: "refunded" })), "applied");
    assert.equal(await processEvent(result.db, fakeChainEvent({ bookingId: locked, eventType: "locked" })), "applied");

    const rows = listAllProviderLedgerEntriesSync(result.db, providerProfileId);
    assert.deepEqual(
      rows.map((row) => [row.kind, row.amount, row.bookingId]).sort(),
      [
        ["deposit_forfeited", "2000000", forfeited],
        ["deposit_refunded", "-3000000", refunded],
        ["deposit_released", "1000000", released],
      ].sort(),
    );
    // Forfeited and delivered are distinct kinds even though both end `released`.
    assert.equal((await getBookingById(result.db, forfeited))?.escrowState, "released");
  } finally {
    closeDatabase(result);
  }
});

// ---------------------------------------------------------------------------
// Reconciler lifecycle paths
// ---------------------------------------------------------------------------

const PLATFORM_ADDRESS = fakeAddress();

function baseSnapshot(seed: { bookingId: string; clientAddress: string; providerAddress: string; tokenAddress: string }): SingleReleaseEscrowSnapshot {
  return {
    title: "Pactly booking",
    description: "Pactly session deposit",
    engagementId: seed.bookingId,
    trustline: { address: seed.tokenAddress, contractId: seed.tokenAddress, symbol: "USDC" },
    platformFee: "0",
    roles: {
      approvers: [seed.clientAddress],
      serviceProviders: [seed.providerAddress],
      releaseSigners: [seed.providerAddress],
      receiver: seed.providerAddress,
      platform: PLATFORM_ADDRESS,
      disputeResolvers: [PLATFORM_ADDRESS],
      admin: PLATFORM_ADDRESS,
    },
    amount: "1",
    milestones: [{ description: "session", approvalsTarget: 1 }],
  };
}

function fakeEscrowRow(
  seed: { bookingId: string; clientAddress: string; providerAddress: string; tokenAddress: string; contractId: string },
  overrides: Partial<EscrowSummary> = {},
  snapshotOverrides: Partial<SingleReleaseEscrowSnapshot> = {},
): EscrowSummary {
  return {
    network: "testnet",
    contractId: seed.contractId,
    type: "single-release",
    engagementId: seed.bookingId,
    status: "active",
    totalAmount: null,
    balance: "0",
    asset: { name: "USDC", address: seed.tokenAddress, contractId: seed.tokenAddress },
    lastLedgerSeq: "100",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    snapshot: { ...baseSnapshot(seed), ...snapshotOverrides },
    ...overrides,
  };
}

async function seedReconcilable(result: ReturnType<typeof openTestDatabase>) {
  const clientAddress = fakeAddress();
  const providerAddress = fakeAddress();
  const tokenAddress = fakeContractId();
  const providerProfileId = await seedProviderProfile(result, { walletAddress: providerAddress });
  const bookingId = await seedBooking(result, {
    providerProfileId,
    clientWalletAddress: clientAddress,
    tokenAddress,
    depositAmount: "10000000",
  });
  const contractId = fakeContractId();
  await updateEscrowContractId(result.db, bookingId, contractId);
  return { bookingId, clientAddress, providerAddress, tokenAddress, contractId, providerProfileId };
}

test("reconciler release and dispute decisions append exactly one ledger entry", async () => {
  const result = openTestDatabase();
  try {
    const releasedSeed = await seedReconcilable(result);
    await processEscrowRow(
      result.db,
      (await getBookingById(result.db, releasedSeed.bookingId)) as BookingRow,
      releasedSeed.providerAddress,
      PLATFORM_ADDRESS,
      fakeEscrowRow(releasedSeed, { status: "released", balance: "0" }),
    );
    // Replaying the same row (new ledger seq so it is evaluated again) must
    // not append a second entry: the source event is the same booking release.
    await processEscrowRow(
      result.db,
      (await getBookingById(result.db, releasedSeed.bookingId)) as BookingRow,
      releasedSeed.providerAddress,
      PLATFORM_ADDRESS,
      fakeEscrowRow(releasedSeed, { status: "released", balance: "0", lastLedgerSeq: "101" }),
    );
    const releasedRows = listAllProviderLedgerEntriesSync(result.db, releasedSeed.providerProfileId);
    assert.equal(releasedRows.length, 1);
    assert.equal(releasedRows[0]?.kind, "deposit_released");
    assert.equal(releasedRows[0]?.amount, "10000000");
    assert.equal(releasedRows[0]?.bookingId, releasedSeed.bookingId);

    // Dispute resolved for the provider: one dispute_split entry with the decision hash.
    const paySeed = await seedReconcilable(result);
    await recordEscrowDisputeResolution(result.db, {
      bookingId: paySeed.bookingId,
      contractId: paySeed.contractId,
      outcome: "pay-provider",
      txHash: "resolve-pay-hash",
      decidedAt: 1_800_000_000,
    });
    await processEscrowRow(
      result.db,
      (await getBookingById(result.db, paySeed.bookingId)) as BookingRow,
      paySeed.providerAddress,
      PLATFORM_ADDRESS,
      fakeEscrowRow(
        paySeed,
        { status: "disputed", balance: "0" },
        { dispute: { isDisputed: true, reason: "no-show", resolved: true } },
      ),
    );
    const payRows = listAllProviderLedgerEntriesSync(result.db, paySeed.providerProfileId);
    assert.deepEqual(
      payRows.map((row) => ({ kind: row.kind, amount: row.amount, txHash: row.txHash })),
      [{ kind: "dispute_split", amount: "10000000", txHash: "resolve-pay-hash" }],
    );

    // Dispute resolved for the client: signed negative (informational outflow).
    const refundSeed = await seedReconcilable(result);
    await recordEscrowDisputeResolution(result.db, {
      bookingId: refundSeed.bookingId,
      contractId: refundSeed.contractId,
      outcome: "refund-client",
      txHash: "resolve-refund-hash",
      decidedAt: 1_800_000_100,
    });
    await processEscrowRow(
      result.db,
      (await getBookingById(result.db, refundSeed.bookingId)) as BookingRow,
      refundSeed.providerAddress,
      PLATFORM_ADDRESS,
      fakeEscrowRow(
        refundSeed,
        { status: "disputed", balance: "0" },
        { dispute: { isDisputed: true, reason: "no-show", resolved: true } },
      ),
    );
    const refundRows = listAllProviderLedgerEntriesSync(result.db, refundSeed.providerProfileId);
    assert.deepEqual(
      refundRows.map((row) => ({ kind: row.kind, amount: row.amount, txHash: row.txHash })),
      [{ kind: "dispute_split", amount: "-10000000", txHash: "resolve-refund-hash" }],
    );
  } finally {
    closeDatabase(result);
  }
});

// ---------------------------------------------------------------------------
// Balances, cash-outs and corrections
// ---------------------------------------------------------------------------

test("platform/cash balances, in-person figure and its one correction append entries", async () => {
  const result = openTestDatabase();
  try {
    const wallet = "GLEDGERWALLET2";
    const providerProfileId = await seedProviderProfile(result, { walletAddress: wallet });

    const platform = await seedBooking(result, {
      providerProfileId,
      depositAmount: "1000000",
      balanceAmount: "500000",
    });
    assert.equal(await markBalancePaidPlatform(result.db, platform, "platform-tx-hash", 1_800_000_000), true);
    // A second write declines and appends nothing.
    assert.equal(await markBalancePaidPlatform(result.db, platform, "platform-tx-hash", 1_800_000_000), false);

    const cash = await seedBooking(result, { providerProfileId, balanceAmount: "250000" });
    assert.equal(await markBalancePaidCashIfUnpaid(result.db, cash, 1_800_000_010), true);
    assert.equal(await markBalancePaidCashIfUnpaid(result.db, cash, 1_800_000_010), false);

    // In-person balance on a cancelled booking, then its single correction.
    const cancelled = await seedBooking(result, { providerProfileId, depositAmount: "1000000" });
    updateEscrowStateSync(result.db, cancelled, "refunded");
    assert.equal(await recordInPersonBalance(result.db, cancelled, "300000", 1_800_000_020), true);
    assert.equal(await correctInPersonBalanceOnce(result.db, cancelled, "400000", 1_800_000_030), true);
    assert.equal(await correctInPersonBalanceOnce(result.db, cancelled, "500000", 1_800_000_040), false);

    const rows = listAllProviderLedgerEntriesSync(result.db, providerProfileId);
    const byKey = Object.fromEntries(rows.map((row) => [row.sourceKey, row]));
    assert.equal(byKey[`booking:${platform}:balance_paid_platform`]?.amount, "500000");
    assert.equal(byKey[`booking:${platform}:balance_paid_platform`]?.txHash, "platform-tx-hash");
    assert.equal(byKey[`booking:${cash}:balance_paid_cash`]?.amount, "250000");
    assert.equal(byKey[`booking:${cancelled}:in_person_balance`]?.kind, "balance_paid_cash");
    assert.equal(byKey[`booking:${cancelled}:in_person_balance`]?.amount, "300000");
    assert.equal(byKey[`booking:${cancelled}:balance_cash_correction`]?.kind, "balance_cash_correction");
    assert.equal(byKey[`booking:${cancelled}:balance_cash_correction`]?.amount, "100000");

    const balances = await getProviderLedgerBalances(result.db, wallet, { from: 1_800_000_000, to: 1_800_000_040 });
    assert.equal(balances.asset, "USDC");
    assert.equal(balances.balances.balance_paid_platform, "500000");
    assert.equal(balances.balances.balance_paid_cash, "550000");
    assert.equal(balances.balances.balance_cash_correction, "100000");
    assert.equal(balances.balances.deposit_released, "0");
  } finally {
    closeDatabase(result);
  }
});

test("cash-out sent and failed append signed entries; a failure before sending appends nothing", async () => {
  const result = openTestDatabase();
  try {
    const wallet = "GLEDGERWALLET3";
    const providerProfileId = await seedProviderProfile(result, { walletAddress: wallet });
    const source = Keypair.random();
    const built = new TransactionBuilder(
      new (await import("@stellar/stellar-sdk")).Account(source.publicKey(), "1"),
      { fee: BASE_FEE, networkPassphrase: config.stellarNetworkPassphrase },
    )
      .addOperation(
        Operation.payment({
          destination: Keypair.random().publicKey(),
          asset: Asset.native(),
          amount: "0.1",
        }),
      )
      .setTimeout(60)
      .build();
    built.sign(source);
    const builtHash = Buffer.from(built.hash()).toString("hex").toLowerCase();

    const id = randomUUID();
    await insertCashOut(result.db, {
      id,
      providerWalletAddress: wallet,
      anchorTransactionId: `anchor-${id}`,
      treasuryAccount: fakeAddress(),
      memo: "memo",
      memoType: "id",
      amount: "2500000",
      fiatAmount: "25.00",
      fiatCurrency: "TRY",
      anchorStatus: "pending",
      status: "awaiting_signature",
      paymentBuiltHash: builtHash,
      createdAt: 1_800_000_000,
      updatedAt: 1_800_000_000,
    });

    // Failure before any transfer left the wallet: no ledger entry.
    dbTransaction(result.db, (tx) => {
      assert.equal(
        writeCashOutFailedSync(tx, { id, providerProfileId, amount: "2500000" }, 1_800_000_001),
        false,
      );
    });

    await submitCashOut(result.db, wallet, id, built.toXDR(), {
      now: () => 1_800_000_100_000,
      submitPayment: {
        sendTransaction: async () =>
          ({ status: "PENDING", hash: "cashout-payment-tx" }) as never,
        waitForTransaction: async () =>
          ({ status: "SUCCESS" }) as never,
      },
    });

    let rows = listAllProviderLedgerEntriesSync(result.db, providerProfileId);
    assert.deepEqual(
      rows.map((row) => [row.kind, row.amount, row.cashOutId, row.txHash]),
      [["cash_out_sent", "-2500000", id, "cashout-payment-tx"]],
    );

    // The anchor later reports failed: the reversal entry is appended once.
    dbTransaction(result.db, (tx) => {
      assert.equal(
        writeCashOutFailedSync(tx, { id, providerProfileId, amount: "2500000" }, 1_800_000_200),
        true,
      );
      assert.equal(
        writeCashOutFailedSync(tx, { id, providerProfileId, amount: "2500000" }, 1_800_000_200),
        false,
      );
    });
    rows = listAllProviderLedgerEntriesSync(result.db, providerProfileId);
    assert.deepEqual(
      rows.map((row) => [row.kind, row.amount]).sort(),
      [
        ["cash_out_failed", "2500000"],
        ["cash_out_sent", "-2500000"],
      ],
    );
  } finally {
    closeDatabase(result);
  }
});

function dbTransaction(db: Parameters<typeof writeCashOutFailedSync>[0], fn: (tx: never) => void): void {
  // `appendProviderLedgerEntrySync` takes a DbOrTx; the test's db handle is
  // the real SQLite transaction host.
  (db as unknown as { transaction: (cb: (tx: unknown) => void) => void }).transaction(fn as never);
}

// ---------------------------------------------------------------------------
// Backfill and week totals
// ---------------------------------------------------------------------------

test("backfill builds entries idempotently, matches week totals and reports unclassifiable bookings", async () => {
  const result = openTestDatabase();
  try {
    const wallet = "GLEDGERWALLET4";
    const providerProfileId = await seedProviderProfile(result, { walletAddress: wallet });
    const now = Math.floor(Date.now() / 1000);

    // A chain-confirmed delivery, a forfeiture and a refund (through the real worker).
    const delivered = await seedBooking(result, { providerProfileId, depositAmount: "1000000" });
    await processEvent(result.db, fakeChainEvent({ bookingId: delivered, eventType: "released" }));
    const forfeited = await seedBooking(result, { providerProfileId, depositAmount: "2000000" });
    await processEvent(result.db, fakeChainEvent({ bookingId: forfeited, eventType: "forfeited" }));
    const refunded = await seedBooking(result, { providerProfileId, depositAmount: "3000000" });
    await processEvent(result.db, fakeChainEvent({ bookingId: refunded, eventType: "refunded" }));
    // Balances paid before the ledger existed: no live entry yet.
    const platform = await seedBooking(result, {
      providerProfileId,
      depositAmount: "1000000",
      balanceAmount: "400000",
    });
    void platform;

    // A corrupted row: escrow says released but the recorded chain event is a refund.
    const conflicted = randomBookingId();
    await seedBooking(result, { bookingId: conflicted, providerProfileId, depositAmount: "500000" });
    updateEscrowStateSync(result.db, conflicted, "released");
    result.db
      .insert(processedEvents)
      .values({
        bookingId: conflicted,
        eventType: "refunded",
        amount: "500000",
        ledger: 9,
        eventId: randomUUID(),
        isAnomaly: false,
        processedAt: Date.now(),
      })
      .run();

    // Only delivered/forfeited/refunded entries exist (3) before backfill.
    assert.equal(listAllProviderLedgerEntriesSync(result.db, providerProfileId).length, 3);

    const report = await backfillProviderLedger(result.db);
    assert.equal(report.inserted, 0, "already-ledgered bookings must not be appended twice");
    assert.ok(report.existing >= 3);
    assert.deepEqual(
      report.unclassifiable.map((item) => item.bookingId),
      [conflicted],
    );

    // Seed a pre-ledger release row (no processed event, just state) and a
    // pre-ledger balance payment, then backfill again.
    const legacyRelease = await seedBooking(result, { providerProfileId, depositAmount: "700000" });
    updateEscrowStateSync(result.db, legacyRelease, "released");
    const legacyCash = await seedBooking(result, {
      providerProfileId,
      balanceAmount: "100000",
      balanceState: "paid_cash",
    });
    const second = await backfillProviderLedger(result.db);
    assert.ok(second.inserted >= 2);
    const third = await backfillProviderLedger(result.db);
    assert.equal(third.inserted, 0, "a second backfill must be a no-op");

    // Week totals read the ledger: released = 1M delivered + 2M forfeited + 700k legacy;
    // returned = 3M refunded.
    const totals = await getProviderDepositTotalsFromLedger(
      result.db,
      providerProfileId,
      now - 7 * 24 * 60 * 60,
      now + 60,
    );
    assert.equal(totals.released.amount, "3700000");
    assert.equal(totals.returned.amount, "3000000");
    assert.equal(totals.released.asset, "USDC");

    const summary = await getProviderDepositTotalsFromLedger(result.db, providerProfileId, now + 120, now + 180);
    assert.equal(summary.released.amount, "0");
    assert.equal(summary.returned.amount, "0");
    void legacyCash;
  } finally {
    closeDatabase(result);
  }
});

// ---------------------------------------------------------------------------
// HTTP route
// ---------------------------------------------------------------------------

test("listProviderLedger pages by cursor, stays scoped to the shop and validates query", async () => {
  const result = openTestDatabase();
  try {
    const wallet = "GLEDGERWALLET5";
    const otherWallet = "GOTHERLEDGERWALLET5";
    const providerProfileId = await seedProviderProfile(result, { walletAddress: wallet });
    const otherProfileId = await seedProviderProfile(result, { walletAddress: otherWallet });

    for (let i = 0; i < 5; i += 1) {
      appendProviderLedgerEntrySync(result.db, {
        providerProfileId,
        kind: "balance_paid_cash",
        amount: String(1000 + i),
        occurredAt: 1_800_000_000 + i,
        sourceKey: `test:${providerProfileId}:${i}`,
      });
    }
    appendProviderLedgerEntrySync(result.db, {
      providerProfileId: otherProfileId,
      kind: "balance_paid_cash",
      amount: "999999",
      occurredAt: 1_800_000_010,
      sourceKey: `test:${otherProfileId}:secret`,
    });

    const first = await listProviderLedger(result.db, wallet, { limit: "2" });
    assert.equal(first.entries.length, 2);
    assert.ok(first.nextCursor);
    assert.equal(first.entries[0]?.amount.amount, "1004");

    const second = await listProviderLedger(result.db, wallet, {
      limit: "2",
      cursor: first.nextCursor as string,
    });
    assert.equal(second.entries.length, 2);
    assert.ok(second.entries.every((entry) => first.entries.every((prior) => prior.id !== entry.id)));
    assert.ok(second.nextCursor);

    const third = await listProviderLedger(result.db, wallet, {
      limit: "2",
      cursor: second.nextCursor as string,
    });
    assert.equal(third.entries.length, 1);
    assert.equal(third.nextCursor, null);

    const all = await listProviderLedger(result.db, wallet, { limit: "50" });
    assert.equal(all.entries.length, 5);
    assert.ok(all.entries.every((entry) => entry.amount.amount !== "999999"));

    const fromTo = await listProviderLedger(result.db, wallet, { from: "1800000002", to: "1800000003" });
    assert.deepEqual(
      fromTo.entries.map((entry) => entry.amount.amount),
      ["1003", "1002"],
    );

    await assert.rejects(
      () => listProviderLedger(result.db, "GNOPROVIDERLEDGER"),
      NotAProviderError,
    );
    await assert.rejects(
      () => listProviderLedger(result.db, wallet, { cursor: "not-a-cursor" }),
      InvalidLedgerQueryError,
    );
    await assert.rejects(
      () => listProviderLedger(result.db, wallet, { limit: "0" }),
      InvalidLedgerQueryError,
    );
    await assert.rejects(
      () => listProviderLedger(result.db, wallet, { from: "10", to: "5" }),
      InvalidLedgerQueryError,
    );
  } finally {
    closeDatabase(result);
  }
});
