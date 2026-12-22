/**
 * Issue #266: purge + retention with an injected clock -- expired auth
 * rows removed and fresh kept, replay still refused after the nonce purge
 * window, booking fields cleared only after retention and never for a
 * disputed booking, batching, and dry run.
 */
import "./testConfigEnv.js";
import { mock, test } from "node:test";
import assert from "node:assert/strict";
import { Keypair, TransactionBuilder } from "@stellar/stellar-sdk";
import { sql } from "drizzle-orm";

import { buildPactlyChallenge, verifyPactlyChallenge } from "../src/auth/challenge.js";
import { PactlyChallengeExpiredError, PactlyChallengeReplayedError } from "../src/auth/errors.js";
import { getBookingById, updateClientEmail, updateEscrowStateSync } from "../src/db/bookings.js";
import {
  BookingPersonalDataExemptError,
  NONCE_MINIMUM_RETENTION_MS,
  eraseBookingPersonalData,
  runPurge,
} from "../src/jobs/purge.js";
import { closeDatabase, openTestDatabase, seedBooking, seedProviderProfile } from "./helpers.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const NOW_MS = 1_800_000_000_000;
const NOW_S = Math.floor(NOW_MS / 1000);

function count(db: ReturnType<typeof openTestDatabase>["db"], table: string): number {
  return db.all<{ n: number }>(sql`SELECT COUNT(*) AS n FROM ${sql.raw(table)}`)[0]!.n;
}

async function seedFinalBooking(
  result: ReturnType<typeof openTestDatabase>,
  options: { finalDaysAgo: number; escrowState?: "released" | "refunded" | "disputed" | "locked" },
): Promise<string> {
  const providerProfileId = await seedProviderProfile(result, { isApproved: true });
  const bookingId = await seedBooking(result, {
    providerProfileId,
    slotStartsAt: NOW_S - options.finalDaysAgo * 86400,
  });
  await updateClientEmail(result.db, bookingId, "purge@example.com");
  result.db.run(sql`
    UPDATE bookings
    SET note = 'private', late_note = 'late',
        intake_answers = ${JSON.stringify([{ questionId: "q1", label: "Allergies?", required: true, answer: "Peanuts" }])},
        anchor_deposit_bank_details = '{"iban":"TR00"}'
    WHERE id = ${bookingId}
  `);
  updateEscrowStateSync(result.db, bookingId, options.escrowState ?? "released", NOW_S - options.finalDaysAgo * 86400);
  return bookingId;
}

test("purge removes expired auth rows past the safety margin and keeps fresh ones", async () => {
  const result = openTestDatabase();
  try {
    const margin = DAY_MS;
    // Nonces: expired long ago, expired within margin, still valid.
    for (const [nonce, expiresAt] of [
      ["old", NOW_MS - margin - 1000],
      ["recent", NOW_MS - 1000],
      ["fresh", NOW_MS + 60_000],
    ] as const) {
      result.db.run(sql`
        INSERT INTO used_challenge_nonces (nonce, expires_at, used_at)
        VALUES (${nonce}, ${expiresAt}, ${expiresAt - 60_000})
      `);
    }
    for (const [id, expiresAt] of [
      ["old", NOW_MS - margin - 1000],
      ["fresh", NOW_MS + 60_000],
    ] as const) {
      result.db.run(sql`
        INSERT INTO webauthn_challenges (id, kind, challenge, expires_at)
        VALUES (${id}, 'login', 'challenge', ${expiresAt})
      `);
      result.db.run(sql`
        INSERT INTO anchor_jwts (wallet_address, jwt, expires_at, updated_at)
        VALUES (${`G${id.toUpperCase()}`}, 'jwt', ${expiresAt}, ${expiresAt - 60_000})
      `);
    }

    const purge = runPurge(result.db, { nowMs: NOW_MS, safetyMarginMs: margin, batchSize: 1 });
    const byTable = new Map(purge.summaries.map((entry) => [entry.table, entry]));
    assert.equal(byTable.get("used_challenge_nonces")?.rowsAffected, 1);
    assert.equal(byTable.get("webauthn_challenges")?.rowsAffected, 1);
    assert.equal(byTable.get("anchor_jwts")?.rowsAffected, 1);
    assert.equal(count(result.db, "used_challenge_nonces"), 2);
    assert.equal(count(result.db, "webauthn_challenges"), 1);
    assert.equal(count(result.db, "anchor_jwts"), 1);

    // One summary row per table, counts and cutoffs only.
    const summaries = result.db.all<{ table_name: string; rows_affected: number; cutoff_at: number }>(
      sql`SELECT table_name, rows_affected, cutoff_at FROM purge_summaries ORDER BY table_name`,
    );
    assert.equal(summaries.length, purge.summaries.length);
    assert.ok(summaries.every((row) => row.cutoff_at <= NOW_MS));
  } finally {
    closeDatabase(result);
  }
});

test("nonce margin is floored at the challenge acceptance window whatever the config says", async () => {
  const result = openTestDatabase();
  try {
    // Expired just inside the acceptance window: a replay could still be
    // accepted, so the nonce must survive even with a zero margin.
    result.db.run(sql`
      INSERT INTO used_challenge_nonces (nonce, expires_at, used_at)
      VALUES ('in-window', ${NOW_MS - NONCE_MINIMUM_RETENTION_MS + 1000}, ${NOW_MS - NONCE_MINIMUM_RETENTION_MS})
    `);
    result.db.run(sql`
      INSERT INTO used_challenge_nonces (nonce, expires_at, used_at)
      VALUES ('past-window', ${NOW_MS - NONCE_MINIMUM_RETENTION_MS - 1000}, ${NOW_MS - NONCE_MINIMUM_RETENTION_MS - 2000})
    `);
    const purge = runPurge(result.db, { nowMs: NOW_MS, safetyMarginMs: 0 });
    assert.equal(purge.summaries.find((entry) => entry.table === "used_challenge_nonces")?.rowsAffected, 1);
    const left = result.db.all<{ nonce: string }>(sql`SELECT nonce FROM used_challenge_nonces`);
    assert.deepEqual(left.map((row) => row.nonce), ["in-window"]);
  } finally {
    closeDatabase(result);
  }
});

test("a replayed challenge is still refused after its nonce's purge window", async () => {
  const result = openTestDatabase();
  try {
    const wallet = Keypair.random();
    const challenge = buildPactlyChallenge(wallet.publicKey());
    const tx = TransactionBuilder.fromXDR(challenge, "Test SDF Network ; September 2015");
    tx.sign(wallet);
    const signed = tx.toXDR();

    const verified = await verifyPactlyChallenge(result.db, signed);
    assert.equal(verified.walletAddress, wallet.publicKey());
    // Immediate replay: refused by the nonce.
    await assert.rejects(() => verifyPactlyChallenge(result.db, signed), PactlyChallengeReplayedError);

    // Purge as of far past the challenge's expiry + margin: nonce goes.
    const purge = runPurge(result.db, { nowMs: Date.now() + 7 * DAY_MS, safetyMarginMs: 0 });
    assert.equal(purge.summaries.find((entry) => entry.table === "used_challenge_nonces")?.rowsAffected, 1);
    assert.equal(count(result.db, "used_challenge_nonces"), 0);

    // At that later time the challenge itself is long expired, so the
    // replay is refused as expired even though its nonce row is gone --
    // which is exactly why purging the nonce cannot reopen replay.
    mock.timers.enable({ apis: ["Date"], now: Date.now() + 7 * DAY_MS });
    try {
      await assert.rejects(() => verifyPactlyChallenge(result.db, signed), PactlyChallengeExpiredError);
    } finally {
      mock.timers.reset();
    }
  } finally {
    closeDatabase(result);
  }
});

test("booking fields clear only after their retention period, per field", async () => {
  const result = openTestDatabase();
  try {
    const oldId = await seedFinalBooking(result, { finalDaysAgo: 100 });
    const recentId = await seedFinalBooking(result, { finalDaysAgo: 10 });

    const purge = runPurge(result.db, {
      nowMs: NOW_MS,
      retentionDays: { clientEmail: 90, bookingNote: 90, lateNote: 30, intakeAnswers: 90, bankDetails: 30 },
    });
    const byTable = new Map(purge.summaries.map((entry) => [entry.table, entry.rowsAffected]));
    assert.equal(byTable.get("bookings.clientEmail"), 1);
    assert.equal(byTable.get("bookings.lateNote"), 1);
    assert.equal(byTable.get("bookings.bankDetails"), 1);

    const old = await getBookingById(result.db, oldId);
    assert.equal(old?.clientEmail, null);
    assert.equal(old?.clientEmailHash, null);
    assert.equal(old?.note, null);
    assert.equal(old?.lateNote, null);
    assert.equal(old?.anchorDepositBankDetails, null);
    // Intake questions kept, answers blanked.
    assert.deepEqual(JSON.parse(old!.intakeAnswers), [
      { questionId: "q1", label: "Allergies?", required: true, answer: "" },
    ]);

    const recent = await getBookingById(result.db, recentId);
    assert.equal(recent?.clientEmail, "purge@example.com");
    assert.equal(recent?.note, "private");
    assert.equal(recent?.lateNote, "late");

    // Idempotent: a second run clears nothing more.
    const again = runPurge(result.db, { nowMs: NOW_MS });
    assert.equal(
      again.summaries.filter((entry) => entry.table.startsWith("bookings.")).reduce((s, e) => s + e.rowsAffected, 0),
      0,
    );
  } finally {
    closeDatabase(result);
  }
});

test("disputed and anomaly bookings are exempt until they close", async () => {
  const result = openTestDatabase();
  try {
    const disputedId = await seedFinalBooking(result, { finalDaysAgo: 100, escrowState: "disputed" });
    const anomalyId = await seedFinalBooking(result, { finalDaysAgo: 100, escrowState: "locked" });
    result.db.run(sql`
      INSERT INTO escrow_processed_events
        (booking_id, contract_id, lifecycle_action, amount, ledger_seq, is_anomaly, processed_at)
      VALUES (${anomalyId}, 'CCONTRACT', 'funded', '1', '1', 1, ${NOW_MS})
    `);
    // A non-final locked booking is not retention-eligible at all.
    const lockedId = await seedFinalBooking(result, { finalDaysAgo: 100, escrowState: "locked" });

    runPurge(result.db, { nowMs: NOW_MS, retentionDays: { clientEmail: 1, bookingNote: 1, lateNote: 1, intakeAnswers: 1, bankDetails: 1 } });
    for (const id of [disputedId, anomalyId, lockedId]) {
      assert.equal((await getBookingById(result.db, id))?.clientEmail, "purge@example.com");
    }

    // Once the dispute closes into a final state long enough ago, the
    // same purge clears it.
    updateEscrowStateSync(result.db, disputedId, "refunded", NOW_S - 100 * 86400);
    runPurge(result.db, { nowMs: NOW_MS, retentionDays: { clientEmail: 1, bookingNote: 1, lateNote: 1, intakeAnswers: 1, bankDetails: 1 } });
    assert.equal((await getBookingById(result.db, disputedId))?.clientEmail, null);
  } finally {
    closeDatabase(result);
  }
});

test("dry run reports what would be removed and changes nothing", async () => {
  const result = openTestDatabase();
  try {
    result.db.run(sql`
      INSERT INTO used_challenge_nonces (nonce, expires_at, used_at)
      VALUES ('old', ${NOW_MS - 2 * DAY_MS}, ${NOW_MS - 2 * DAY_MS})
    `);
    const bookingId = await seedFinalBooking(result, { finalDaysAgo: 100 });

    const dry = runPurge(result.db, { nowMs: NOW_MS, dryRun: true, batchSize: 1 });
    assert.ok(dry.summaries.reduce((sum, entry) => sum + entry.rowsAffected, 0) > 0);
    assert.equal(count(result.db, "used_challenge_nonces"), 1);
    assert.equal(count(result.db, "purge_summaries"), 0, "dry run writes no summary rows");
    assert.equal((await getBookingById(result.db, bookingId))?.clientEmail, "purge@example.com");
  } finally {
    closeDatabase(result);
  }
});

test("batching respects its limit and still removes the whole backlog", async () => {
  const result = openTestDatabase();
  try {
    for (let i = 0; i < 7; i += 1) {
      result.db.run(sql`
        INSERT INTO webauthn_challenges (id, kind, challenge, expires_at)
        VALUES (${`old-${i}`}, 'login', 'challenge', ${NOW_MS - 2 * DAY_MS})
      `);
    }
    const purge = runPurge(result.db, { nowMs: NOW_MS, batchSize: 3 });
    assert.equal(purge.summaries.find((entry) => entry.table === "webauthn_challenges")?.rowsAffected, 7);
    assert.equal(count(result.db, "webauthn_challenges"), 0);
  } finally {
    closeDatabase(result);
  }
});

test("client erasure shares the clearing implementation and refuses in dispute", async () => {
  const result = openTestDatabase();
  try {
    const bookingId = await seedFinalBooking(result, { finalDaysAgo: 1 });
    const booking = await getBookingById(result.db, bookingId);
    assert.equal(eraseBookingPersonalData(result.db, bookingId, "GSOMEONEELSE"), false);
    assert.equal(eraseBookingPersonalData(result.db, bookingId, booking!.clientWalletAddress), true);
    const erased = await getBookingById(result.db, bookingId);
    assert.equal(erased?.clientEmail, null);
    assert.equal(erased?.note, null);
    assert.equal(erased?.anchorDepositBankDetails, null);
    assert.deepEqual(JSON.parse(erased!.intakeAnswers), [
      { questionId: "q1", label: "Allergies?", required: true, answer: "" },
    ]);

    const disputedId = await seedFinalBooking(result, { finalDaysAgo: 1, escrowState: "disputed" });
    const disputed = await getBookingById(result.db, disputedId);
    assert.throws(
      () => eraseBookingPersonalData(result.db, disputedId, disputed!.clientWalletAddress),
      BookingPersonalDataExemptError,
    );
  } finally {
    closeDatabase(result);
  }
});
