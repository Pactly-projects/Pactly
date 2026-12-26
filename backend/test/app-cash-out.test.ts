/**
 * Issue #256: HTTP boundary for resumable cash-outs, reservations, resume
 * and cancel. Every anchor/balance/payment stage is injected.
 */
import "./testConfigEnv.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { Account, Keypair, TransactionBuilder, rpc } from "@stellar/stellar-sdk";

import { createApp } from "../src/app.js";
import { config } from "../src/config.js";
import { upsertAnchorJwt } from "../src/db/anchorJwts.js";
import type { CashOutDeps } from "../src/services/cashOut.js";
import type { Sep6Transaction } from "../src/anchor/sep6-deposit.js";
import { closeDatabase, FAKE_USDC, openTestDatabase, seedProviderProfile, sessionJwt } from "./helpers.js";

function fakeJwt(sub: string): string {
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(JSON.stringify({ sub, iat: now, exp: now + 86_400 })).toString("base64url");
  return `${header}.${payload}.unsigned`;
}

interface AppCashOutState {
  nowMs: number;
  balance: string;
  openCalls: number;
  txStatus: string;
  txMemo?: string;
  submitted: number;
}

function makeDeps(state: AppCashOutState): CashOutDeps {
  return {
    now: () => state.nowMs,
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
      return {
        id: `wd-${state.openCalls}`,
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
  const state: AppCashOutState = {
    nowMs: Date.now(),
    balance: "100000000",
    openCalls: 0,
    txStatus: "pending_user_transfer_start",
    submitted: 0,
  };
  const deps = makeDeps(state);
  const app = createApp(result.db, { cashOutDeps: deps });
  const headers = {
    authorization: `Bearer ${await sessionJwt(wallet)}`,
    "content-type": "application/json",
  };
  return { result, provider, wallet, state, deps, app, headers };
}

function signEnvelope(unsignedXdr: string, signer: Keypair): string {
  const tx = TransactionBuilder.fromXDR(unsignedXdr, config.stellarNetworkPassphrase);
  tx.sign(signer);
  return tx.toXDR();
}

test("POST /me/provider/cash-out returns the existing cash-out and balance shows the reservation", async () => {
  const { result, app, headers, state } = await setup();
  try {
    const first = await app.request("/me/provider/cash-out", {
      method: "POST",
      headers,
      body: JSON.stringify({ amount: "40000000" }),
    });
    assert.equal(first.status, 200);
    const started = (await first.json()) as { cashOutId: string; unsignedXdr: string };
    assert.ok(started.cashOutId);
    assert.ok(started.unsignedXdr);

    const second = await app.request("/me/provider/cash-out", {
      method: "POST",
      headers,
      body: JSON.stringify({ amount: "40000000" }),
    });
    assert.equal(second.status, 200);
    const existing = (await second.json()) as { cashOutId: string; unsignedXdr: string };
    assert.equal(existing.cashOutId, started.cashOutId);
    assert.equal(state.openCalls, 1);

    const balance = await app.request("/me/provider/cash-out/balance", { headers });
    assert.equal(balance.status, 200);
    const body = (await balance.json()) as { balance: string; reserved: string; asset: string };
    assert.equal(body.balance, "60000000");
    assert.equal(body.reserved, "40000000");
    assert.equal(body.asset, "USDC");
  } finally {
    closeDatabase(result);
  }
});

test("POST /me/provider/cash-out/:id/resume rebuilds and refuses the replaced envelope", async () => {
  const { result, app, headers, state } = await setup();
  try {
    const start = await app.request("/me/provider/cash-out", {
      method: "POST",
      headers,
      body: JSON.stringify({ amount: "40000000" }),
    });
    const started = (await start.json()) as { cashOutId: string; unsignedXdr: string };
    state.nowMs += 6 * 60 * 1000;

    const resume = await app.request(`/me/provider/cash-out/${started.cashOutId}/resume`, {
      method: "POST",
      headers,
    });
    assert.equal(resume.status, 200);
    const resumed = (await resume.json()) as { cashOutId: string; unsignedXdr: string };
    assert.equal(resumed.cashOutId, started.cashOutId);
    assert.notEqual(resumed.unsignedXdr, started.unsignedXdr);
    assert.equal(state.openCalls, 1);

    const staleSigned = signEnvelope(started.unsignedXdr, Keypair.random());
    const staleSubmit = await app.request(`/me/provider/cash-out/${started.cashOutId}/submit`, {
      method: "POST",
      headers,
      body: JSON.stringify({ signedXdr: staleSigned }),
    });
    assert.equal(staleSubmit.status, 409);
    const body = (await staleSubmit.json()) as { code: string };
    assert.equal(body.code, "XDR_MISMATCH");
  } finally {
    closeDatabase(result);
  }
});

test("POST /me/provider/cash-out/:id/resume returns 409 when the anchor memo changed", async () => {
  const { result, app, headers, state } = await setup();
  try {
    const start = await app.request("/me/provider/cash-out", {
      method: "POST",
      headers,
      body: JSON.stringify({ amount: "40000000" }),
    });
    const started = (await start.json()) as { cashOutId: string };
    state.nowMs += 6 * 60 * 1000;
    state.txMemo = "changed";
    const resume = await app.request(`/me/provider/cash-out/${started.cashOutId}/resume`, {
      method: "POST",
      headers,
    });
    assert.equal(resume.status, 409);
    const body = (await resume.json()) as { code: string };
    assert.equal(body.code, "ANCHOR_INSTRUCTIONS_MISMATCH");
  } finally {
    closeDatabase(result);
  }
});

test("POST /me/provider/cash-out/:id/cancel works before send and releases the reservation", async () => {
  const { result, app, headers, state } = await setup();
  try {
    const start = await app.request("/me/provider/cash-out", {
      method: "POST",
      headers,
      body: JSON.stringify({ amount: "40000000" }),
    });
    const started = (await start.json()) as { cashOutId: string; unsignedXdr: string };

    const cancel = await app.request(`/me/provider/cash-out/${started.cashOutId}/cancel`, {
      method: "POST",
      headers,
    });
    assert.equal(cancel.status, 200);
    const cancelled = (await cancel.json()) as { status: string; reason?: string; reservedAmount?: string };
    assert.equal(cancelled.status, "failed");
    assert.equal(cancelled.reason, "You cancelled this cash-out.");
    assert.equal(cancelled.reservedAmount, undefined);

    const balance = await app.request("/me/provider/cash-out/balance", { headers });
    const balanceBody = (await balance.json()) as { balance: string; reserved: string };
    assert.equal(balanceBody.reserved, "0");
    assert.equal(balanceBody.balance, "100000000");

    const again = await app.request(`/me/provider/cash-out/${started.cashOutId}/cancel`, {
      method: "POST",
      headers,
    });
    assert.equal(again.status, 409);
    assert.equal(((await again.json()) as { code: string }).code, "CASH_OUT_STATE");

    const submit = await app.request(`/me/provider/cash-out/${started.cashOutId}/submit`, {
      method: "POST",
      headers,
      body: JSON.stringify({ signedXdr: signEnvelope(started.unsignedXdr, Keypair.random()) }),
    });
    assert.equal(submit.status, 409);
    assert.equal(((await submit.json()) as { code: string }).code, "CASH_OUT_STATE");
  } finally {
    closeDatabase(result);
  }
});

test("POST /me/provider/cash-out/:id/cancel is refused after send", async () => {
  const { result, provider, app, headers, state } = await setup();
  try {
    const start = await app.request("/me/provider/cash-out", {
      method: "POST",
      headers,
      body: JSON.stringify({ amount: "40000000" }),
    });
    const started = (await start.json()) as { cashOutId: string; unsignedXdr: string };
    const signed = signEnvelope(started.unsignedXdr, provider);
    const submit = await app.request(`/me/provider/cash-out/${started.cashOutId}/submit`, {
      method: "POST",
      headers,
      body: JSON.stringify({ signedXdr: signed }),
    });
    assert.equal(submit.status, 200);
    const submitted = (await submit.json()) as { status: string };
    assert.equal(submitted.status, "sent");
    assert.equal(state.submitted, 1);

    const cancel = await app.request(`/me/provider/cash-out/${started.cashOutId}/cancel`, {
      method: "POST",
      headers,
    });
    assert.equal(cancel.status, 409);
    assert.equal(((await cancel.json()) as { code: string }).code, "CASH_OUT_STATE");
  } finally {
    closeDatabase(result);
  }
});
