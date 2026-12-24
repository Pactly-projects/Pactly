import "./testConfigEnv.js";
import { test } from "node:test";
import assert from "node:assert/strict";

import { closeDatabase, openTestDatabase, seedProviderProfile } from "./helpers.js";
import { holdSlot } from "../src/services/booking.js";
import { getUnallocatedFunds } from "../src/services/unallocatedFunds.js";
import { listFundLedger } from "../src/db/fundLedger.js";
import { setAnchorDeposit } from "../src/db/bookings.js";
import { insertFundLedgerSync } from "../src/db/fundLedger.js";
import { eq } from "drizzle-orm";
import { bookings } from "../src/db/schema.js";

const FAKE_USDC = {
  resolveUsdcAsset: async () => ({
    code: "USDC",
    issuer: "GAAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQDZ7H",
    contractId: "CUSDCFAKE",
  }),
};

test("lapsed completed-transfer hold contributes to unallocated funds", async () => {
  const result = openTestDatabase();
  try {
    const provider = await seedProviderProfile(result, { isApproved: true });
    const now = Math.floor(Date.now() / 1000);
    const hold = await holdSlot(result.db, {
      providerProfileId: provider,
      clientWalletAddress: "GUNALLOCATEDCLIENT",
      slotStartsAt: now + 3600,
    }, FAKE_USDC);
    await setAnchorDeposit(result.db, hold.bookingId, {
      id: "deposit-completed",
      status: "completed",
      amountOut: "15000000",
      updatedAt: now,
    });

    const view = await getUnallocatedFunds(result.db, "GUNALLOCATEDCLIENT", {
      now: now,
      readBalance: async () => ({ balance: "15000000", hasTrustline: true }),
      resolveUsdcAsset: FAKE_USDC.resolveUsdcAsset,
    });
    assert.equal(view.unallocatedBalance, "15000000");

    await result.db.update(bookings)
      .set({ holdExpiresAt: now - 1 })
      .where(eq(bookings.id, hold.bookingId))
      .run();
  } finally {
    closeDatabase(result);
  }
});

test("pending holds cannot share one account balance", async () => {
  const result = openTestDatabase();
  try {
    const provider = await seedProviderProfile(result, { isApproved: true });
    const now = Math.floor(Date.now() / 1000);
    await holdSlot(result.db, {
      providerProfileId: provider,
      clientWalletAddress: "GSHAREDCLIENT",
      slotStartsAt: now + 3600,
    }, FAKE_USDC);
    await holdSlot(result.db, {
      providerProfileId: provider,
      clientWalletAddress: "GSHAREDCLIENT",
      slotStartsAt: now + 7200,
    }, FAKE_USDC);

    const view = await getUnallocatedFunds(result.db, "GSHAREDCLIENT", {
      now,
      readBalance: async () => ({ balance: "10000000", hasTrustline: true }),
      resolveUsdcAsset: FAKE_USDC.resolveUsdcAsset,
    });
    assert.equal(view.unallocatedBalance, "0");
  } finally {
    closeDatabase(result);
  }
});

test("withdrawal reservation and completion are recorded in the ledger", async () => {
  const result = openTestDatabase();
  try {
    const now = Math.floor(Date.now() / 1000);
    insertFundLedgerSync(result.db, {
      walletAddress: "GLEDGERCLIENT",
      kind: "withdrawal-reservation",
      amount: "5000000",
      bookingId: null,
      withdrawalId: "cash-out-1",
      createdAt: now,
    });
    insertFundLedgerSync(result.db, {
      walletAddress: "GLEDGERCLIENT",
      kind: "withdrawal-completed",
      amount: "5000000",
      bookingId: null,
      withdrawalId: "cash-out-1",
      createdAt: now,
    });
    const rows = await listFundLedger(result.db, "GLEDGERCLIENT");
    assert.deepEqual(rows.map((row) => row.kind), ["withdrawal-completed", "withdrawal-reservation"]);
  } finally {
    closeDatabase(result);
  }
});
