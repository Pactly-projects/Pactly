/**
 * Issue #256: resumable cash-outs and reservations. Anchor, balance and
 * payment stages are injected; nothing reaches the network.
 */
import "./testConfigEnv.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { Account, Keypair, TransactionBuilder, rpc } from "@stellar/stellar-sdk";

import {
  AnchorInstructionsMismatchError,
  CashOutStateError,
  cancelCashOut,
  getCashOutBalance,
  pollCashOut,
  resumeCashOut,
  startCashOut,
  submitCashOut,
  type CashOutDeps,
} from "../src/services/cashOut.js";
import { XdrMismatchError } from "../src/services/booking.js";
import { pollAnchorTransfersOnce } from "../src/services/anchorPoller.js";
import { PAYMENT_TIMEOUT_SECONDS } from "../src/payments/stellar.js";
import { getCashOutById, listCashOutsForProvider, insertCashOutSync } from "../src/db/cashOuts.js";
import { upsertAnchorJwt } from "../src/db/anchorJwts.js";
import { config } from "../src/config.js";
import type { AnchorFetchLike } from "../src/anchor/http.js";
import type { Sep6Transaction } from "../src/anchor/sep6-deposit.js";
import { closeDatabase, FAKE_USDC, openTestDatabase, seedProviderProfile } from "./helpers.js";

const HOME = "tr-mock-anchor.fly.dev";
const USDC_ISSUER = "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5";

function fakeJwt(sub: string): string {
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(JSON.stringify({ sub, iat: now, exp: now + 86_400 })).toString("base64url");
  return `${header}.${payload}.unsigned`;
}

function toml(): string {
  return `
WEB_AUTH_ENDPOINT="https://${HOME}/auth"
SIGNING_KEY="${Keypair.random().publicKey()}"
TRANSFER_SERVER="https://${HOME}/sep6"
KYC_SERVER="https://${HOME}/sep12"
ANCHOR_QUOTE_SERVER="https://${HOME}/sep38"

[[CURRENCIES]]
code="USDC"
issuer="${USDC_ISSUER}"

[[CURRENCIES]]
code="TRY"
display_decimals=2
`;
}

function transactionRouter(txStatus: string): AnchorFetchLike {
  const body = toml();
  return async (url) => {
    const parsed = new URL(url);
    const json = (status: number, payload: unknown) => ({
      ok: status < 300,
      status,
      json: async () => payload,
      text: async () => (typeof payload === "string" ? payload : JSON.stringify(payload)),
    });
    if (parsed.pathname.endsWith("/.well-known/stellar.toml")) {
      return { ok: true, status: 200, json: async () => ({}), text: async () => body };
    }
    if (parsed.pathname === "/sep38/info") {
      return json(200, { assets: [{ asset: `stellar:USDC:${USDC_ISSUER}` }, { asset: "iso4217:TRY" }] });
    }
    if (parsed.pathname === "/sep38/price") return json(200, { buy_amount: "97.51" });
    if (parsed.pathname === "/sep6/info") {
      return json(200, { withdraw: { USDC: { enabled: true, authentication_required: true } } });
    }
    if (parsed.pathname === "/sep6/transaction") {
      return json(200, {
        transaction: {
          id: parsed.searchParams.get("id") ?? "wd-1",
          status: txStatus,
          amount_in: "97.51",
        },
      });
    }
    throw new Error(`unexpected ${url}`);
  };
}

interface CashOutTestState {
  nowMs: number;
  balance: string;
  openCalls: number;
  openTxIds: string[];
  txStatus: string;
  txMemo?: string;
  txAccount?: string;
  submitted: number;
}

function makeDeps(state: CashOutTestState): CashOutDeps {
  return {
    now: () => state.nowMs,
    fetchImpl: async () => {
      throw new Error("test should inject every anchor stage");
    },
    resolveUsdcAsset: async () => FAKE_USDC,
    fetchQuote: async () => ({
      amount: "10000000",
      asset: "USDC",
      fiat: { amount: "97.51", currency: "TRY", decimals: 2 },
      quotedAt: Math.floor(state.nowMs / 1000),
      maxAgeSeconds: 60,
      expiresAt: Math.floor(state.nowMs / 1000) + 60,
      spreadApplied: true,
    }),
    fetchWithdrawLimits: async () => ({ assetCode: "USDC" }),
    ensureSep12Approved: async () => {},
    readBalance: async () => ({ balance: state.balance, hasTrustline: true }),
    openWithdraw: async () => {
      state.openCalls += 1;
      const id = `wd-${state.openCalls}`;
      state.openTxIds.push(id);
      return {
        id,
        accountId: Keypair.random().publicKey(),
        memo: String(state.openCalls),
        memoType: "id",
        status: "pending_user_transfer_start",
      };
    },
    fetchTransaction: async (id: string): Promise<Sep6Transaction> => ({
      id,
      status: state.txStatus,
      bankDetails: {},
      ...(state.txMemo !== undefined ? { withdrawMemo: state.txMemo, withdrawMemoType: "id" } : {}),
      ...(state.txAccount !== undefined ? { withdrawAccountId: state.txAccount } : {}),
    }),
    buildPayment: {
      getAccount: async (publicKey) => new Account(publicKey, "1"),
      clockMs: () => state.nowMs,
    },
    submitPayment: {
      sendTransaction: async () => {
        state.submitted += 1;
        return { status: "PENDING", hash: "abc123" } as unknown as rpc.Api.SendTransactionResponse;
      },
      waitForTransaction: async () =>
        ({ status: rpc.Api.GetTransactionStatus.SUCCESS }) as unknown as rpc.Api.GetTransactionResponse,
    },
  };
}

async function setup() {
  const result = openTestDatabase();
  const provider = Keypair.random();
  const wallet = provider.publicKey();
  await seedProviderProfile(result, { walletAddress: wallet, isApproved: true });
  await upsertAnchorJwt(result.db, {
    walletAddress: wallet,
    jwt: fakeJwt(wallet),
    expiresAt: Date.now() + 86_400_000,
    updatedAt: Date.now(),
  });
  const state: CashOutTestState = {
    nowMs: Date.now(),
    balance: "100000000",
    openCalls: 0,
    openTxIds: [],
    txStatus: "pending_user_transfer_start",
    submitted: 0,
  };
  return { result, provider, wallet, state, deps: makeDeps(state) };
}

function signEnvelope(unsignedXdr: string, signer: Keypair): string {
  const tx = TransactionBuilder.fromXDR(unsignedXdr, config.stellarNetworkPassphrase);
  tx.sign(signer);
  return tx.toXDR();
}

test("concurrent starts yield one open cash-out and one reserved row", async () => {
  const { result, wallet, state, deps } = await setup();
  try {
    const [first, second] = await Promise.all([
      startCashOut(result.db, wallet, "40000000", deps),
      startCashOut(result.db, wallet, "40000000", deps),
    ]);
    assert.equal(first.cashOutId, second.cashOutId);
    assert.equal(first.unsignedXdr, second.unsignedXdr);
    assert.equal(state.openCalls, 2, "both requests reached the anchor before the transaction");
    const rows = await listCashOutsForProvider(result.db, wallet);
    assert.equal(rows.length, 1);
    assert.equal(rows[0]?.status, "awaiting_signature");
    assert.equal(rows[0]?.reservedAmount, "40000000");
  } finally {
    closeDatabase(result);
  }
});

test("a reservation reduces the available balance and cancel releases it", async () => {
  const { result, wallet, state, deps } = await setup();
  try {
    const started = await startCashOut(result.db, wallet, "40000000", deps);
    const before = await getCashOutBalance(result.db, wallet, deps);
    assert.equal(before.balance, "60000000");
    assert.equal(before.reserved, "40000000");

    // An unrelated payment drops the wallet below the reservation: available
    // never goes negative, and the reservation stays until it is settled.
    state.balance = "30000000";
    const dropped = await getCashOutBalance(result.db, wallet, deps);
    assert.equal(dropped.balance, "0");
    assert.equal(dropped.reserved, "40000000");

    const again = await startCashOut(result.db, wallet, "40000000", deps);
    assert.equal(again.cashOutId, started.cashOutId);
    assert.equal(state.openCalls, 1, "a second start returns the existing cash-out");

    const cancelled = await cancelCashOut(result.db, wallet, started.cashOutId, deps);
    assert.equal(cancelled.status, "failed");
    assert.equal(cancelled.reservedAmount, undefined);
    const after = await getCashOutBalance(result.db, wallet, deps);
    assert.equal(after.balance, "30000000");
    assert.equal(after.reserved, "0");
  } finally {
    closeDatabase(result);
  }
});

test("an expired envelope is resumed for the same open anchor transaction", async () => {
  const { result, wallet, state, deps } = await setup();
  try {
    const started = await startCashOut(result.db, wallet, "40000000", deps);
    const original = await getCashOutById(result.db, started.cashOutId);
    state.nowMs += (PAYMENT_TIMEOUT_SECONDS + 1) * 1000;

    const resumed = await resumeCashOut(result.db, wallet, started.cashOutId, deps);
    assert.equal(resumed.cashOutId, started.cashOutId);
    assert.notEqual(resumed.unsignedXdr, started.unsignedXdr);
    assert.equal(state.openCalls, 1, "resume does not open a new anchor transaction");
    const row = await getCashOutById(result.db, started.cashOutId);
    assert.equal(row?.anchorTransactionId, original?.anchorTransactionId);
    assert.equal(row?.paymentBuiltXdr, resumed.unsignedXdr);
    assert.equal(row?.reservedAmount, "40000000");
    assert.ok((row?.paymentBuiltExpiresAt ?? 0) > Math.floor(state.nowMs / 1000));

    // The old envelope is refused; the rebuilt one matches the anchor memo/destination.
    const oldSigned = signEnvelope(started.unsignedXdr, Keypair.random());
    await assert.rejects(
      submitCashOut(result.db, wallet, started.cashOutId, oldSigned, deps),
      XdrMismatchError,
    );
  } finally {
    closeDatabase(result);
  }
});

test("resume refuses when the anchor changed its memo", async () => {
  const { result, wallet, state, deps } = await setup();
  try {
    const started = await startCashOut(result.db, wallet, "40000000", deps);
    state.nowMs += (PAYMENT_TIMEOUT_SECONDS + 1) * 1000;
    state.txMemo = "999";
    await assert.rejects(
      resumeCashOut(result.db, wallet, started.cashOutId, deps),
      AnchorInstructionsMismatchError,
    );
    const row = await getCashOutById(result.db, started.cashOutId);
    assert.equal(row?.paymentBuiltXdr, started.unsignedXdr);
    assert.equal(row?.reservedAmount, "40000000");
  } finally {
    closeDatabase(result);
  }
});

test("resume refuses when the anchor changed its destination account", async () => {
  const { result, wallet, state, deps } = await setup();
  try {
    const started = await startCashOut(result.db, wallet, "40000000", deps);
    state.nowMs += (PAYMENT_TIMEOUT_SECONDS + 1) * 1000;
    state.txAccount = Keypair.random().publicKey();
    await assert.rejects(
      resumeCashOut(result.db, wallet, started.cashOutId, deps),
      AnchorInstructionsMismatchError,
    );
    const row = await getCashOutById(result.db, started.cashOutId);
    assert.equal(row?.paymentBuiltXdr, started.unsignedXdr);
  } finally {
    closeDatabase(result);
  }
});

test("an expired anchor transaction is marked expired and releases its reservation", async () => {
  const { result, wallet, state, deps } = await setup();
  try {
    const started = await startCashOut(result.db, wallet, "40000000", deps);
    state.txStatus = "expired";
    const polled = await pollCashOut(result.db, wallet, started.cashOutId, deps);
    assert.equal(polled.status, "expired");
    assert.equal(polled.reservedAmount, undefined);
    const row = await getCashOutById(result.db, started.cashOutId);
    assert.equal(row?.reservedAmount, null);
    const balance = await getCashOutBalance(result.db, wallet, deps);
    assert.equal(balance.balance, "100000000");
    assert.equal(balance.reserved, "0");
  } finally {
    closeDatabase(result);
  }
});

test("the runner tick expires a stale awaiting_signature row", async () => {
  const { result, wallet, state } = await setup();
  try {
    const nowSeconds = Math.floor(state.nowMs / 1000);
    insertCashOutSync(result.db, {
      id: "legacy-open",
      providerWalletAddress: wallet,
      anchorTransactionId: "wd-stale",
      treasuryAccount: Keypair.random().publicKey(),
      memo: "1",
      memoType: "id",
      amount: "40000000",
      fiatAmount: "97.51",
      fiatCurrency: "TRY",
      anchorStatus: "pending_user_transfer_start",
      status: "awaiting_signature",
      paymentBuiltExpiresAt: nowSeconds - 10,
      reservedAmount: "40000000",
      createdAt: nowSeconds - 3_600,
      updatedAt: nowSeconds - 3_600,
    });
    await pollAnchorTransfersOnce(result.db, {
      fetchImpl: transactionRouter("expired"),
      now: () => state.nowMs,
    });
    const row = await getCashOutById(result.db, "legacy-open");
    assert.equal(row?.status, "expired");
    assert.equal(row?.reservedAmount, null);
  } finally {
    closeDatabase(result);
  }
});

test("cancel is refused after the payment has been sent", async () => {
  const { result, provider, wallet, state, deps } = await setup();
  try {
    const started = await startCashOut(result.db, wallet, "40000000", deps);
    const signed = signEnvelope(started.unsignedXdr, provider);
    const sent = await submitCashOut(result.db, wallet, started.cashOutId, signed, deps);
    assert.equal(sent.status, "sent");
    assert.equal(sent.reservedAmount, undefined);
    assert.equal(state.submitted, 1);
    await assert.rejects(
      cancelCashOut(result.db, wallet, started.cashOutId, deps),
      CashOutStateError,
    );
  } finally {
    closeDatabase(result);
  }
});

test("a legacy open row with no reservation still blocks a second start", async () => {
  const { result, wallet, state, deps } = await setup();
  try {
    const nowSeconds = Math.floor(state.nowMs / 1000);
    insertCashOutSync(result.db, {
      id: "legacy-row",
      providerWalletAddress: wallet,
      anchorTransactionId: "wd-legacy",
      treasuryAccount: Keypair.random().publicKey(),
      memo: "7",
      memoType: "id",
      amount: "25000000",
      fiatAmount: "60.00",
      fiatCurrency: "TRY",
      anchorStatus: "pending_user_transfer_start",
      status: "awaiting_signature",
      createdAt: nowSeconds,
      updatedAt: nowSeconds,
    });
    const balance = await getCashOutBalance(result.db, wallet, deps);
    assert.equal(balance.reserved, "25000000");
    assert.equal(balance.balance, "75000000");

    const started = await startCashOut(result.db, wallet, "25000000", deps);
    assert.equal(started.cashOutId, "legacy-row");
    assert.equal(state.openCalls, 0, "a legacy open row is reused, not replaced");
    const row = await getCashOutById(result.db, "legacy-row");
    assert.equal(row?.anchorTransactionId, "wd-legacy");
    assert.equal(row?.paymentBuiltXdr, started.unsignedXdr);
    assert.equal(row?.reservedAmount, "25000000");
  } finally {
    closeDatabase(result);
  }
});
