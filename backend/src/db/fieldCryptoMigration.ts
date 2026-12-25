/**
 * Issue #267: the batch migration that encrypts pre-existing plain values,
 * the check that reports plain values left, and key rotation.
 *
 * All three walk the same column registry, in bounded batches, each batch
 * in its own transaction. The predicates are the resume mechanism: the
 * migration selects values without the `enc:v1:` prefix and rotation
 * selects values not under the current key version, so an interrupted run
 * simply re-runs and picks up what is left -- rows already converted are
 * never selected again. Reads accept plain and encrypted values
 * throughout, so this can run against a live database.
 *
 * Nothing here logs or returns a value: results are counts per column.
 * A value that carries the prefix but does not decrypt aborts its batch
 * (rolled back) with {@link FieldDecryptionError} rather than being
 * overwritten.
 *
 * Run it with `npm run -w backend field-crypto -- check|migrate|rotate
 * [--batch-size N] [--dry-run]` (see `fieldCryptoCli.ts` and the README).
 */
import { sql } from "drizzle-orm";

import type { Db } from "./client.js";
import {
  FIELD_CONTEXTS,
  clientEmailHash,
  fieldCrypto,
  fieldValueKeyVersion,
  isEncryptedFieldValue,
} from "./fieldCrypto.js";

interface EncryptedColumn {
  table: "anchor_jwts" | "bookings";
  column: string;
  pk: string;
  context: string;
  /** Bookings' email also maintains its keyed hash column. */
  maintainEmailHash?: boolean;
}

const COLUMNS: readonly EncryptedColumn[] = [
  { table: "anchor_jwts", column: "jwt", pk: "wallet_address", context: FIELD_CONTEXTS.anchorJwt },
  { table: "bookings", column: "client_email", pk: "id", context: FIELD_CONTEXTS.clientEmail, maintainEmailHash: true },
  { table: "bookings", column: "note", pk: "id", context: FIELD_CONTEXTS.bookingNote },
  { table: "bookings", column: "late_note", pk: "id", context: FIELD_CONTEXTS.lateNote },
  {
    table: "bookings",
    column: "anchor_deposit_bank_details",
    pk: "id",
    context: FIELD_CONTEXTS.bankDetails,
  },
];

export interface FieldCryptoBatchOptions {
  /** Rows per batch/transaction. Default 500. */
  batchSize?: number;
  /** Stop after this many batches per column (the resume seam tests and
   * an operator throttling a live run both use). Default: no limit. */
  maxBatches?: number;
  /** Count what would change, write nothing. */
  dryRun?: boolean;
}

export interface FieldCryptoColumnResult {
  table: string;
  column: string;
  /** Rows converted (or that would convert, on a dry run). */
  converted: number;
  batches: number;
}

export interface FieldCryptoRunResult {
  columns: FieldCryptoColumnResult[];
  totalConverted: number;
  dryRun: boolean;
}

interface RawRow {
  pk: string;
  value: string;
}

function selectBatch(db: Db, column: EncryptedColumn, predicate: ReturnType<typeof sql>, limit: number): RawRow[] {
  return db.all<RawRow>(sql`
    SELECT ${sql.raw(column.pk)} AS pk, ${sql.raw(column.column)} AS value
    FROM ${sql.raw(column.table)}
    WHERE ${sql.raw(column.column)} IS NOT NULL AND ${predicate}
    ORDER BY ${sql.raw(column.pk)}
    LIMIT ${limit}
  `);
}

function countWhere(db: Db, column: EncryptedColumn, predicate: ReturnType<typeof sql>): number {
  const rows = db.all<{ n: number }>(sql`
    SELECT COUNT(*) AS n FROM ${sql.raw(column.table)}
    WHERE ${sql.raw(column.column)} IS NOT NULL AND ${predicate}
  `);
  return rows[0]?.n ?? 0;
}

const plainPredicateFor = (column: EncryptedColumn) => sql`${sql.raw(column.column)} NOT LIKE 'enc:v1:%'`;

/** Plain values still stored, per column -- the migration-period check.
 * Counts only; a value is never read into a result or a log. */
export function countPlainFieldValues(db: Db): FieldCryptoColumnResult[] {
  return COLUMNS.map((column) => ({
    table: column.table,
    column: column.column,
    converted: countWhere(db, column, plainPredicateFor(column)),
    batches: 0,
  }));
}

function runBatches(
  db: Db,
  options: FieldCryptoBatchOptions,
  predicateFor: (column: EncryptedColumn) => ReturnType<typeof sql>,
  convert: (column: EncryptedColumn, value: string) => string,
): FieldCryptoRunResult {
  const batchSize = Math.max(1, options.batchSize ?? 500);
  const maxBatches = options.maxBatches ?? Number.POSITIVE_INFINITY;
  const dryRun = options.dryRun ?? false;
  const columns: FieldCryptoColumnResult[] = [];

  for (const column of COLUMNS) {
    let converted = 0;
    let batches = 0;
    if (dryRun) {
      converted = countWhere(db, column, predicateFor(column));
      columns.push({ table: column.table, column: column.column, converted, batches: 0 });
      continue;
    }
    while (batches < maxBatches) {
      const rows = selectBatch(db, column, predicateFor(column), batchSize);
      if (rows.length === 0) break;
      batches += 1;
      // One transaction per batch: an interrupted run leaves whole batches
      // converted and the rest plain, never a half-written batch.
      db.transaction((tx) => {
        for (const row of rows) {
          const stored = convert(column, row.value);
          if (column.maintainEmailHash) {
            const plain = fieldCrypto().decrypt(stored, column.context);
            tx.run(sql`
              UPDATE bookings
              SET client_email = ${stored}, client_email_hash = ${clientEmailHash(plain)}
              WHERE id = ${row.pk}
            `);
          } else {
            tx.run(sql`
              UPDATE ${sql.raw(column.table)}
              SET ${sql.raw(column.column)} = ${stored}
              WHERE ${sql.raw(column.pk)} = ${row.pk}
            `);
          }
        }
      });
      converted += rows.length;
      if (rows.length < batchSize) break;
    }
    columns.push({ table: column.table, column: column.column, converted, batches });
  }

  return {
    columns,
    totalConverted: columns.reduce((sum, column) => sum + column.converted, 0),
    dryRun,
  };
}

/**
 * Encrypts every remaining plain value, in resumable batches. Also fills
 * the client-email hash for rows that predate it. Safe to re-run: a
 * second run converts nothing.
 */
export function migratePlainFieldValues(db: Db, options: FieldCryptoBatchOptions = {}): FieldCryptoRunResult {
  const crypto = fieldCrypto();
  return runBatches(db, options, plainPredicateFor, (column, value) => {
    if (isEncryptedFieldValue(value)) return value;
    return crypto.encrypt(value, column.context);
  });
}

/**
 * Re-encrypts every value not already under the current key version
 * (plain values included, so rotation also finishes a migration), and
 * recomputes the email hash under the current key. Configure the new key
 * as the highest version (or name it current), keep the old key
 * configured until this completes, then drop the old key. A value under
 * a version that is no longer configured aborts its batch with
 * {@link FieldDecryptionError} and is left untouched.
 */
export function rotateFieldEncryption(db: Db, options: FieldCryptoBatchOptions = {}): FieldCryptoRunResult {
  const crypto = fieldCrypto();
  const currentPrefix = `enc:v1:k${crypto.currentVersion}:%`;
  return runBatches(
    db,
    options,
    (column) => sql`${sql.raw(column.column)} NOT LIKE ${currentPrefix}`,
    (column, value) => {
      if (fieldValueKeyVersion(value) === crypto.currentVersion) return value;
      const plain = crypto.decrypt(value, column.context);
      return crypto.encrypt(plain, column.context);
    },
  );
}
