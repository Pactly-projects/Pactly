/**
 * Issue #267: field encryption -- round trips, tamper detection, version
 * handling, rotation, and the batch migration over a plain fixture.
 */
import "./testConfigEnv.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { sql } from "drizzle-orm";

import {
  FIELD_CONTEXTS,
  FieldDecryptionError,
  createFieldCrypto,
  fieldValueKeyVersion,
  isEncryptedFieldValue,
  parseFieldEncryptionKeys,
  setFieldCryptoForTests,
} from "../src/db/fieldCrypto.js";
import {
  countPlainFieldValues,
  migratePlainFieldValues,
  rotateFieldEncryption,
} from "../src/db/fieldCryptoMigration.js";
import { getAnchorJwt, upsertAnchorJwt } from "../src/db/anchorJwts.js";
import {
  getBookingById,
  listBookingsByClientEmail,
  setAnchorDeposit,
  setBookingNote,
  setLateNote,
  updateClientEmail,
  updateEscrowStateSync,
} from "../src/db/bookings.js";
import { closeDatabase, openTestDatabase, seedBooking } from "./helpers.js";

const KEY_V1 = "field-encryption-test-key-version-one-0123456789";
const KEY_V2 = "field-encryption-test-key-version-two-0123456789";

async function withCrypto<T>(crypto: ReturnType<typeof createFieldCrypto>, run: () => Promise<T>): Promise<T> {
  setFieldCryptoForTests(crypto);
  try {
    return await run();
  } finally {
    setFieldCryptoForTests(null);
  }
}

test("round trip: encrypted value carries prefix and key version, decrypts back, random IV", () => {
  const crypto = createFieldCrypto(new Map([[1, KEY_V1]]));
  const a = crypto.encrypt("client@example.com", FIELD_CONTEXTS.clientEmail);
  const b = crypto.encrypt("client@example.com", FIELD_CONTEXTS.clientEmail);
  assert.ok(isEncryptedFieldValue(a));
  assert.equal(fieldValueKeyVersion(a), 1);
  assert.notEqual(a, b, "same plain text must not produce identical ciphertext");
  assert.ok(!a.includes("client@example.com"));
  assert.equal(crypto.decrypt(a, FIELD_CONTEXTS.clientEmail), "client@example.com");
  assert.equal(crypto.decrypt(b, FIELD_CONTEXTS.clientEmail), "client@example.com");
});

test("empty string and null stay distinct", () => {
  const crypto = createFieldCrypto(new Map([[1, KEY_V1]]));
  const encryptedEmpty = crypto.encrypt("", FIELD_CONTEXTS.bookingNote);
  assert.ok(isEncryptedFieldValue(encryptedEmpty));
  assert.equal(crypto.decrypt(encryptedEmpty, FIELD_CONTEXTS.bookingNote), "");
  assert.equal(crypto.encryptNullable(null, FIELD_CONTEXTS.bookingNote), null);
  assert.equal(crypto.decryptNullable(null, FIELD_CONTEXTS.bookingNote), null);
  assert.equal(crypto.decryptNullable(encryptedEmpty, FIELD_CONTEXTS.bookingNote), "");
});

test("plain pre-migration values read back unchanged", () => {
  const crypto = createFieldCrypto(new Map([[1, KEY_V1]]));
  assert.equal(crypto.decrypt("plain old note", FIELD_CONTEXTS.bookingNote), "plain old note");
  assert.equal(isEncryptedFieldValue("plain old note"), false);
  assert.equal(fieldValueKeyVersion("plain old note"), undefined);
});

test("tampering, wrong column, and unknown key version throw FieldDecryptionError without the value", () => {
  const crypto = createFieldCrypto(new Map([[1, KEY_V1]]));
  const stored = crypto.encrypt("secret note", FIELD_CONTEXTS.bookingNote);
  const parts = stored.split(".");
  const tampered = [...parts.slice(0, -1), `${parts.at(-1)!.slice(0, -2)}AA`].join(".");
  assert.throws(
    () => crypto.decrypt(tampered, FIELD_CONTEXTS.bookingNote),
    (error: unknown) =>
      error instanceof FieldDecryptionError && !error.message.includes("secret") && !error.message.includes(stored),
  );
  // AAD binding: the same ciphertext in another column does not decrypt.
  assert.throws(() => crypto.decrypt(stored, FIELD_CONTEXTS.lateNote), FieldDecryptionError);
  // Key version no longer configured.
  const v2Only = createFieldCrypto(new Map([[2, KEY_V2]]));
  assert.throws(
    () => v2Only.decrypt(stored, FIELD_CONTEXTS.bookingNote),
    (error: unknown) => error instanceof FieldDecryptionError && error.keyVersion === 1,
  );
  // Malformed prefix.
  assert.throws(() => crypto.decrypt("enc:v1:not-a-real-value", FIELD_CONTEXTS.bookingNote), FieldDecryptionError);
});

test("parseFieldEncryptionKeys validates shape without echoing material", () => {
  const keys = parseFieldEncryptionKeys(`1:${KEY_V1}, 2:${KEY_V2}`);
  assert.deepEqual([...keys.keys()], [1, 2]);
  assert.throws(() => parseFieldEncryptionKeys("1:short"), /FIELD_ENCRYPTION_KEYS/);
  assert.throws(() => parseFieldEncryptionKeys(`1:${KEY_V1},1:${KEY_V2}`), /twice/);
  assert.throws(() => parseFieldEncryptionKeys("nonsense"), /FIELD_ENCRYPTION_KEYS/);
});

test("accessors encrypt on write and decrypt on read; raw columns are not plain text", async () => {
  const result = openTestDatabase();
  try {
    await withCrypto(createFieldCrypto(new Map([[1, KEY_V1]])), async () => {
      const bookingId = await seedBooking(result, {});
      await updateClientEmail(result.db, bookingId, "Client@Example.com");
      await setBookingNote(result.db, bookingId, "private note text");
      updateEscrowStateSync(result.db, bookingId, "locked");
      await setLateNote(result.db, bookingId, "running late");
      await setAnchorDeposit(result.db, bookingId, {
        id: `anchor-${bookingId}`,
        status: "pending_user_transfer_start",
        bankDetailsJson: JSON.stringify({ iban: "TR00 1234", bank: "Test Bank" }),
        updatedAt: 1_700_000_000,
      });
      await upsertAnchorJwt(result.db, {
        walletAddress: "GWALLETTEST",
        jwt: "header.payload.signature",
        expiresAt: Date.now() + 60_000,
      });

      const raw = result.db.all<Record<string, string | null>>(sql`
        SELECT client_email, client_email_hash, note, late_note, anchor_deposit_bank_details
        FROM bookings WHERE id = ${bookingId}
      `)[0]!;
      for (const column of ["client_email", "note", "late_note", "anchor_deposit_bank_details"] as const) {
        assert.ok(isEncryptedFieldValue(raw[column] ?? null), `${column} should be encrypted at rest`);
      }
      assert.ok(!JSON.stringify(raw).includes("Client@Example.com"));
      assert.ok(!JSON.stringify(raw).includes("private note"));
      assert.ok(!JSON.stringify(raw).includes("TR00"));
      assert.match(raw.client_email_hash!, /^h1:k1:[0-9a-f]{64}$/);

      const rawJwt = result.db.all<{ jwt: string }>(
        sql`SELECT jwt FROM anchor_jwts WHERE wallet_address = 'GWALLETTEST'`,
      )[0]!;
      assert.ok(isEncryptedFieldValue(rawJwt.jwt));
      assert.ok(!rawJwt.jwt.includes("payload"));

      const booking = await getBookingById(result.db, bookingId);
      assert.equal(booking?.clientEmail, "Client@Example.com");
      assert.equal(booking?.note, "private note text");
      assert.equal(booking?.lateNote, "running late");
      assert.deepEqual(JSON.parse(booking!.anchorDepositBankDetails!), { iban: "TR00 1234", bank: "Test Bank" });
      assert.equal((await getAnchorJwt(result.db, "GWALLETTEST"))?.jwt, "header.payload.signature");

      // Equality lookup goes through the keyed hash, case-insensitively.
      const found = await listBookingsByClientEmail(result.db, "client@example.COM");
      assert.deepEqual(found.map((row) => row.id), [bookingId]);
      assert.deepEqual(await listBookingsByClientEmail(result.db, "nobody@example.com"), []);
    });
  } finally {
    closeDatabase(result);
  }
});

test("batch migration encrypts a plain fixture, resumes, and the check reports plain left", async () => {
  const result = openTestDatabase();
  try {
    const bookingA = await seedBooking(result, {});
    const bookingB = await seedBooking(result, {});
    // Plain fixture rows, as a pre-#267 database holds them (seedBooking's
    // own anchor deposit write is replaced with plain values here).
    for (const [id, email] of [
      [bookingA, "a@example.com"],
      [bookingB, "b@example.com"],
    ] as const) {
      result.db.run(sql`
        UPDATE bookings
        SET client_email = ${email}, client_email_hash = NULL, note = 'plain note',
            late_note = 'plain late', anchor_deposit_bank_details = '{"iban":"TR99"}'
        WHERE id = ${id}
      `);
    }
    result.db.run(sql`
      INSERT INTO anchor_jwts (wallet_address, jwt, expires_at, updated_at)
      VALUES ('GPLAIN', 'plain.jwt.token', ${Date.now() + 60_000}, ${Date.now()})
    `);

    await withCrypto(createFieldCrypto(new Map([[1, KEY_V1]])), async () => {
      const before = countPlainFieldValues(result.db);
      assert.equal(before.reduce((sum, column) => sum + column.converted, 0), 9);

      // Dry run reports and writes nothing.
      const dry = migratePlainFieldValues(result.db, { batchSize: 1, dryRun: true });
      assert.equal(dry.totalConverted, 9);
      assert.equal(countPlainFieldValues(result.db).reduce((sum, c) => sum + c.converted, 0), 9);

      // One batch per column, then resume: resumable by predicate.
      const first = migratePlainFieldValues(result.db, { batchSize: 1, maxBatches: 1 });
      assert.ok(first.totalConverted > 0 && first.totalConverted < 9);
      assert.ok(countPlainFieldValues(result.db).reduce((sum, c) => sum + c.converted, 0) > 0);

      const rest = migratePlainFieldValues(result.db, { batchSize: 1 });
      assert.equal(first.totalConverted + rest.totalConverted, 9);
      assert.equal(countPlainFieldValues(result.db).reduce((sum, c) => sum + c.converted, 0), 0);

      // Re-running converts nothing; values still read back plain.
      assert.equal(migratePlainFieldValues(result.db).totalConverted, 0);
      assert.equal((await getBookingById(result.db, bookingA))?.clientEmail, "a@example.com");
      assert.equal((await getBookingById(result.db, bookingB))?.note, "plain note");
      assert.equal((await getAnchorJwt(result.db, "GPLAIN"))?.jwt, "plain.jwt.token");
      // The email hash was backfilled by the migration.
      assert.deepEqual(
        (await listBookingsByClientEmail(result.db, "b@example.com")).map((row) => row.id),
        [bookingB],
      );
    });
  } finally {
    closeDatabase(result);
  }
});

test("key rotation re-encrypts under the new version and rehashes email", async () => {
  const result = openTestDatabase();
  try {
    const bookingId = await seedBooking(result, {});
    await withCrypto(createFieldCrypto(new Map([[1, KEY_V1]])), async () => {
      await updateClientEmail(result.db, bookingId, "rotate@example.com");
      await setBookingNote(result.db, bookingId, "rotate me");
    });
    const rawBefore = result.db.all<{ client_email: string; client_email_hash: string }>(
      sql`SELECT client_email, client_email_hash FROM bookings WHERE id = ${bookingId}`,
    )[0]!;
    assert.equal(fieldValueKeyVersion(rawBefore.client_email), 1);

    await withCrypto(
      createFieldCrypto(
        new Map([
          [1, KEY_V1],
          [2, KEY_V2],
        ]),
      ),
      async () => {
        const rotated = rotateFieldEncryption(result.db, { batchSize: 2 });
        assert.ok(rotated.totalConverted >= 2);
        const rawAfter = result.db.all<{ client_email: string; client_email_hash: string; note: string }>(
          sql`SELECT client_email, client_email_hash, note FROM bookings WHERE id = ${bookingId}`,
        )[0]!;
        assert.equal(fieldValueKeyVersion(rawAfter.client_email), 2);
        assert.equal(fieldValueKeyVersion(rawAfter.note), 2);
        assert.match(rawAfter.client_email_hash, /^h1:k2:/);
        assert.notEqual(rawAfter.client_email_hash, rawBefore.client_email_hash);
        assert.equal((await getBookingById(result.db, bookingId))?.clientEmail, "rotate@example.com");
        assert.deepEqual(
          (await listBookingsByClientEmail(result.db, "rotate@example.com")).map((row) => row.id),
          [bookingId],
        );
        // Idempotent once everything is current.
        assert.equal(rotateFieldEncryption(result.db).totalConverted, 0);
      },
    );

    // After rotation the old key can be dropped entirely.
    await withCrypto(createFieldCrypto(new Map([[2, KEY_V2]])), async () => {
      assert.equal((await getBookingById(result.db, bookingId))?.note, "rotate me");
    });
  } finally {
    closeDatabase(result);
  }
});
