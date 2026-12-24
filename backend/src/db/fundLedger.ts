import { randomUUID } from "node:crypto";
import { and, desc, eq, isNull } from "drizzle-orm";

import type { Db, DbOrTx } from "./client.js";
import { fundLedger, type FundLedgerKind } from "./schema.js";

export interface FundLedgerRow {
  id: string;
  walletAddress: string;
  kind: FundLedgerKind;
  amount: string;
  bookingId: string | null;
  withdrawalId: string | null;
  createdAt: number;
}

export function insertFundLedgerSync(
  db: DbOrTx,
  values: Omit<FundLedgerRow, "id"> & { id?: string },
): void {
  db.insert(fundLedger).values({
    id: values.id ?? randomUUID(),
    walletAddress: values.walletAddress,
    kind: values.kind,
    amount: values.amount,
    bookingId: values.bookingId,
    withdrawalId: values.withdrawalId,
    createdAt: values.createdAt,
  }).run();
}

export async function listFundLedger(db: Db, walletAddress: string): Promise<FundLedgerRow[]> {
  return db.select().from(fundLedger)
    .where(eq(fundLedger.walletAddress, walletAddress))
    .orderBy(desc(fundLedger.createdAt), desc(fundLedger.id));
}

export async function getBookingAllocation(db: Db, walletAddress: string, bookingId: string): Promise<FundLedgerRow | undefined> {
  const rows = await db.select().from(fundLedger).where(and(
    eq(fundLedger.walletAddress, walletAddress),
    eq(fundLedger.bookingId, bookingId),
    eq(fundLedger.kind, "booking-allocation"),
  )).limit(1);
  return rows[0];
}

export async function getPendingWithdrawalReservation(db: Db, withdrawalId: string): Promise<FundLedgerRow | undefined> {
  const rows = await db.select().from(fundLedger).where(and(
    eq(fundLedger.withdrawalId, withdrawalId),
    eq(fundLedger.kind, "withdrawal-reservation"),
  )).limit(1);
  return rows[0];
}

export async function sumPendingWithdrawalReservations(db: Db, walletAddress: string): Promise<bigint> {
  const reservationRows = await db.select({ amount: fundLedger.amount, withdrawalId: fundLedger.withdrawalId })
    .from(fundLedger)
    .where(and(eq(fundLedger.walletAddress, walletAddress), eq(fundLedger.kind, "withdrawal-reservation")));
  let reserved = 0n;
  for (const row of reservationRows) {
    if (!row.withdrawalId) continue;
    const terminal = await db.select({ id: fundLedger.id }).from(fundLedger).where(and(
      eq(fundLedger.walletAddress, walletAddress),
      eq(fundLedger.withdrawalId, row.withdrawalId),
      eq(fundLedger.kind, "withdrawal-completed"),
    )).limit(1);
    const failed = await db.select({ id: fundLedger.id }).from(fundLedger).where(and(
      eq(fundLedger.walletAddress, walletAddress),
      eq(fundLedger.withdrawalId, row.withdrawalId),
      eq(fundLedger.kind, "withdrawal-failed"),
    )).limit(1);
    if (terminal.length === 0 && failed.length === 0) reserved += /^\d+$/.test(row.amount) ? BigInt(row.amount) : 0n;
  }
  return reserved;
}
