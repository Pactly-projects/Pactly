/**
 * Issue #355: the only place SQL touches `provider_ledger_entries`. Entries
 * are append-only -- inserted with `onConflictDoNothing` on the unique
 * `sourceKey`, never updated or deleted. Every write helper is synchronous so
 * it can run inside the same better-sqlite3 transaction as the state change
 * that caused it.
 */
import { randomUUID } from "node:crypto";
import { and, asc, desc, eq, gte, lte, sql } from "drizzle-orm";

import type { DbOrTx } from "./client.js";
import { providerLedgerEntries, type ProviderLedgerKind } from "./schema.js";

export type ProviderLedgerRow = typeof providerLedgerEntries.$inferSelect;

export interface NewProviderLedgerEntry {
  providerProfileId: string;
  bookingId?: string | null;
  cashOutId?: string | null;
  kind: ProviderLedgerKind;
  /** Signed integer string, smallest unit (AD-7). */
  amount: string;
  asset?: string;
  txHash?: string | null;
  occurredAt: number;
  sourceKey: string;
  id?: string;
  recordedAt?: number;
}

/** Inserts one entry, ignoring a replay of the same `sourceKey`. Returns
 * `true` only when a new row was actually appended. */
export function appendProviderLedgerEntrySync(db: DbOrTx, entry: NewProviderLedgerEntry): boolean {
  const now = Math.floor(Date.now() / 1000);
  const result = db
    .insert(providerLedgerEntries)
    .values({
      id: entry.id ?? randomUUID(),
      providerProfileId: entry.providerProfileId,
      bookingId: entry.bookingId ?? null,
      cashOutId: entry.cashOutId ?? null,
      kind: entry.kind,
      amount: entry.amount,
      asset: entry.asset ?? "USDC",
      txHash: entry.txHash ?? null,
      occurredAt: entry.occurredAt,
      sourceKey: entry.sourceKey,
      recordedAt: entry.recordedAt ?? now,
    })
    .onConflictDoNothing({ target: providerLedgerEntries.sourceKey })
    .run();
  return result.changes > 0;
}

export function hasProviderLedgerSourceKeySync(db: DbOrTx, sourceKey: string): boolean {
  const row = db
    .select({ id: providerLedgerEntries.id })
    .from(providerLedgerEntries)
    .where(eq(providerLedgerEntries.sourceKey, sourceKey))
    .get();
  return row !== undefined;
}

export function listProviderLedgerEntriesSync(
  db: DbOrTx,
  providerProfileId: string,
  options: { from?: number; to?: number; limit: number; before?: { occurredAt: number; id: string } } = { limit: 50 },
): ProviderLedgerRow[] {
  const conditions = [eq(providerLedgerEntries.providerProfileId, providerProfileId)];
  if (options.from !== undefined) {
    conditions.push(gte(providerLedgerEntries.occurredAt, options.from));
  }
  if (options.to !== undefined) {
    conditions.push(lte(providerLedgerEntries.occurredAt, options.to));
  }
  if (options.before) {
    conditions.push(
      sql`(${providerLedgerEntries.occurredAt} < ${options.before.occurredAt} OR (${providerLedgerEntries.occurredAt} = ${options.before.occurredAt} AND ${providerLedgerEntries.id} < ${options.before.id}))`,
    );
  }
  return db
    .select()
    .from(providerLedgerEntries)
    .where(and(...conditions))
    .orderBy(desc(providerLedgerEntries.occurredAt), desc(providerLedgerEntries.id))
    .limit(options.limit)
    .all();
}

export function listAllProviderLedgerEntriesSync(db: DbOrTx, providerProfileId: string): ProviderLedgerRow[] {
  return db
    .select()
    .from(providerLedgerEntries)
    .where(eq(providerLedgerEntries.providerProfileId, providerProfileId))
    .orderBy(asc(providerLedgerEntries.occurredAt), asc(providerLedgerEntries.id))
    .all();
}
