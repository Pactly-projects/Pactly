/**
 * Issue #328: full pair-matrix & source-level enforcement suite for the three
 * booking/cash-out lifecycle state machines (`escrowState`, `balanceState`,
 * and cash-out `status`).
 */
import "./testConfigEnv.js";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import {
  BALANCE_TRANSITIONS,
  CASH_OUT_TRANSITIONS,
  ESCROW_TRANSITIONS,
  MACHINE_STATES,
  TRANSITION_SOURCES,
  applyLifecycleTransitionSync,
  evaluateTransition,
  getRefusedTransitionCounts,
  resetRefusedTransitionCounts,
  type TransitionSource,
} from "../src/db/bookingTransitions.js";
import {
  getBookingById,
  setBookingNote,
  updateBalanceState,
  updateEscrowState,
  updateEscrowStateIfNotTerminalSync,
} from "../src/db/bookings.js";
import { getCashOutById, insertCashOutSync, updateCashOutSync } from "../src/db/cashOuts.js";
import { BALANCE_STATES, CASH_OUT_STATES, ESCROW_STATES } from "../src/db/schema.js";
import { closeDatabase, openTestDatabase, randomBookingId, seedBooking, seedProviderProfile } from "./helpers.js";

function seedTestCashOut(db: ReturnType<typeof openTestDatabase>["db"], id: string, providerWallet: string): void {
  insertCashOutSync(db, {
    id,
    providerWalletAddress: providerWallet,
    anchorTransactionId: `anchor-${id}`,
    treasuryAccount: providerWallet,
    memo: "1234",
    memoType: "id",
    amount: "10000000",
    fiatAmount: "100.00",
    fiatCurrency: "TRY",
    anchorStatus: "incomplete",
    status: "awaiting_signature",
    createdAt: 1000,
    updatedAt: 1000,
  });
}

test("enumerates every (from, to, source) triple across escrow, balance, and cash-out tables", async () => {
  assert.deepEqual(MACHINE_STATES.escrow, [null, ...ESCROW_STATES]);
  assert.deepEqual(MACHINE_STATES.balance, BALANCE_STATES);
  assert.deepEqual(MACHINE_STATES.cash_out, CASH_OUT_STATES);

  for (const from of MACHINE_STATES.escrow) {
    for (const to of ESCROW_STATES) {
      const rule = ESCROW_TRANSITIONS.find((r) => r.from === from && r.to === to);
      for (const source of TRANSITION_SOURCES) {
        const result = openTestDatabase();
        try {
          const bookingId = await seedBooking(result);
          if (from !== null) {
            applyLifecycleTransitionSync(result.db, { machine: "escrow", id: bookingId, to: from, source: "admin" });
          }
          const logs: string[] = [];
          const out = applyLifecycleTransitionSync(result.db, {
            machine: "escrow",
            id: bookingId,
            to,
            source,
            log: (m) => logs.push(m),
          });
          if (from === to) {
            assert.equal(out.status, "noop");
          } else if (rule && rule.sources.includes(source)) {
            assert.equal(out.status, "applied");
            assert.equal((await getBookingById(result.db, bookingId))?.escrowState, to);
          } else {
            assert.equal(out.status, "refused");
            assert.equal((await getBookingById(result.db, bookingId))?.escrowState, from);
            assert.equal(logs.length, 1);
            assert.match(logs[0]!, new RegExp(`bookingId=${bookingId}`));
          }
        } finally {
          closeDatabase(result);
        }
      }
    }
  }
});

test("enumerates every pair of balanceState and cashOut status transitions against the tables", async () => {
  for (const from of BALANCE_STATES) {
    for (const to of BALANCE_STATES) {
      const rule = BALANCE_TRANSITIONS.find((r) => r.from === from && r.to === to);
      for (const source of TRANSITION_SOURCES) {
        const result = openTestDatabase();
        try {
          const bookingId = await seedBooking(result, { balanceState: from });
          const out = applyLifecycleTransitionSync(result.db, {
            machine: "balance",
            id: bookingId,
            to,
            source,
            log: () => {},
          });
          if (from === to) {
            assert.equal(out.status, "noop");
          } else if (rule && rule.sources.includes(source)) {
            assert.equal(out.status, "applied");
            assert.equal((await getBookingById(result.db, bookingId))?.balanceState, to);
          } else {
            assert.equal(out.status, "refused");
            assert.equal((await getBookingById(result.db, bookingId))?.balanceState, from);
          }
        } finally {
          closeDatabase(result);
        }
      }
    }
  }

  for (const from of CASH_OUT_STATES) {
    for (const to of CASH_OUT_STATES) {
      const rule = CASH_OUT_TRANSITIONS.find((r) => r.from === from && r.to === to);
      for (const source of TRANSITION_SOURCES) {
        const result = openTestDatabase();
        try {
          const cashId = `co-${from}-${to}-${source}`;
          seedTestCashOut(result.db, cashId, "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF");
          if (from !== "awaiting_signature") {
            applyLifecycleTransitionSync(result.db, { machine: "cash_out", id: cashId, to: from, source: "admin", log: () => {} });
          }
          const out = applyLifecycleTransitionSync(result.db, {
            machine: "cash_out",
            id: cashId,
            to,
            source,
            log: () => {},
          });
          if (from === to) {
            assert.equal(out.status, "noop");
          } else if (rule && rule.sources.includes(source)) {
            assert.equal(out.status, "applied");
            assert.equal((await getCashOutById(result.db, cashId))?.status, to);
          } else {
            assert.equal(out.status, "refused");
            assert.equal((await getCashOutById(result.db, cashId))?.status, from);
          }
        } finally {
          closeDatabase(result);
        }
      }
    }
  }
});

test("edge cases: null initial state, duplicate noop, sequential batch, outer tx preservation, and operations counters", async () => {
  const result = openTestDatabase();
  try {
    resetRefusedTransitionCounts();
    const bookingId = await seedBooking(result);
    assert.equal((await getBookingById(result.db, bookingId))?.escrowState, null);

    // 1. First event from null
    const first = await updateEscrowState(result.db, bookingId, "locked");
    assert.equal(first.status, "applied");

    // 2. Duplicate transition returns noop, not an error
    const dup = await updateEscrowState(result.db, bookingId, "locked");
    assert.equal(dup.status, "noop");

    // 3. Sequential reconciler batch: released then stale locked -> refused
    assert.equal(updateEscrowStateIfNotTerminalSync(result.db, bookingId, "released"), true);
    assert.equal(updateEscrowStateIfNotTerminalSync(result.db, bookingId, "locked"), false);
    assert.equal((await getBookingById(result.db, bookingId))?.escrowState, "released");

    // 4. Refused transition inside an outer transaction preserves caller's other writes
    const otherId = await seedBooking(result);
    await updateEscrowState(result.db, otherId, "locked");
    await setBookingNote(result.db, otherId, "before-outer");
    const logs: string[] = [];
    result.db.transaction((tx) => {
      updateCashOutSync(tx, "missing-cashout", { status: "sent", updatedAt: 2000 }, "user_action");
      const refused = applyLifecycleTransitionSync(tx, {
        machine: "balance",
        id: bookingId,
        to: "paid_cash",
        source: "event_worker" as TransitionSource,
        log: (m) => logs.push(m),
      });
      assert.equal(refused.status, "refused");
      applyLifecycleTransitionSync(tx, { machine: "balance", id: otherId, to: "paid_cash", source: "user_action" });
    });

    assert.equal((await getBookingById(result.db, otherId))?.balanceState, "paid_cash");
    assert.equal((await getBookingById(result.db, bookingId))?.balanceState, "unpaid");
    assert.equal(logs.length, 1);
    assert.match(logs[0]!, /from=unpaid to=paid_cash source=event_worker reason=disallowed_source/);

    const counts = getRefusedTransitionCounts();
    assert.ok(counts.total >= 3);
    assert.ok(counts.byMachine.escrow >= 1);
    assert.ok(counts.byMachine.balance >= 1);
    assert.ok(counts.byMachine.cash_out >= 1);

    await updateBalanceState(result.db, bookingId, "paid_platform");
    assert.equal((await getBookingById(result.db, bookingId))?.balanceState, "paid_platform");
    assert.deepEqual(evaluateTransition("balance", "paid_platform", "paid_cash", "user_action"), {
      allowed: false,
      reason: "illegal_transition",
    });
    assert.equal(updateEscrowStateIfNotTerminalSync(result.db, randomBookingId(), "locked"), false);
  } finally {
    closeDatabase(result);
  }
});

function collectTsFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      out.push(...collectTsFiles(full));
    } else if (entry.endsWith(".ts")) {
      out.push(full);
    }
  }
  return out;
}

test("source-level guard: no direct escrowState, balanceState, or cashOuts status writes exist outside bookingTransitions.ts", () => {
  const srcRoot = fileURLToPath(new URL("../src", import.meta.url));
  const files = collectTsFiles(srcRoot);
  const violations: string[] = [];

  for (const file of files) {
    const rel = relative(srcRoot, file).replace(/\\/g, "/");
    if (rel === "db/bookingTransitions.ts") continue;
    const raw = readFileSync(file, "utf8");
    const stripped = raw.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");

    if (/\.set\s*\(\s*\{[^}]*\b(escrowState|balanceState)\b/.test(stripped)) {
      violations.push(`${rel}: direct .set({ escrowState/balanceState }) write`);
    }
    if (/update\s*\(\s*cashOuts\s*\)[\s\S]{0,120}?\.set\s*\(\s*\{[^}]*\bstatus\b/.test(stripped)) {
      violations.push(`${rel}: direct update(cashOuts).set({ status }) write`);
    }
    if (/UPDATE\s+bookings\s+SET[\s\S]{0,160}?\b(escrow_state|balance_state)\s*=/i.test(stripped)) {
      violations.push(`${rel}: raw SQL UPDATE bookings SET escrow_state/balance_state`);
    }
    if (/UPDATE\s+cash_outs\s+SET[\s\S]{0,160}?\bstatus\s*=/i.test(stripped)) {
      violations.push(`${rel}: raw SQL UPDATE cash_outs SET status`);
    }
  }

  assert.deepEqual(violations, []);
});
