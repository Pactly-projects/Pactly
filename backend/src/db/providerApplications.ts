import { asc, desc, and, eq, gt, or } from "drizzle-orm";

import type { TimestampIdCursorKey } from "../http/pagination.js";
import type { Db, DbOrTx } from "./client.js";
import { providerApplications, type ProviderApplicationState } from "./schema.js";

export type ProviderApplicationRow = typeof providerApplications.$inferSelect;

export interface NewProviderApplication {
  id: string;
  walletAddress: string;
  name: string;
  title: string;
  categoryId: string;
  serviceDescription: string;
  sessionFormat: string;
  sessionLengthMinutes: number;
  /** Integer string, smallest unit (AD-7). */
  sessionPriceAmount: string;
  depositRateBps: number;
  cancellationWindowHours: number;
  createdAt: number;
}

export async function insertProviderApplication(db: Db, values: NewProviderApplication): Promise<void> {
  await db.insert(providerApplications).values({ ...values, state: "pending" });
}

export async function getProviderApplicationById(db: Db, id: string): Promise<ProviderApplicationRow | undefined> {
  const rows = await db.select().from(providerApplications).where(eq(providerApplications.id, id)).limit(1);
  return rows[0];
}

/** A wallet may apply again after a rejection, so "its application" is
 * always the newest one. */
export async function getLatestProviderApplicationByWallet(
  db: Db,
  walletAddress: string,
): Promise<ProviderApplicationRow | undefined> {
  const rows = await db
    .select()
    .from(providerApplications)
    .where(eq(providerApplications.walletAddress, walletAddress))
    .orderBy(desc(providerApplications.createdAt), desc(providerApplications.id))
    .limit(1);
  return rows[0];
}

/** Oldest first -- the admin queue is a queue. */
export async function listPendingProviderApplications(db: Db): Promise<ProviderApplicationRow[]> {
  return db
    .select()
    .from(providerApplications)
    .where(eq(providerApplications.state, "pending"))
    .orderBy(asc(providerApplications.createdAt), asc(providerApplications.id));
}

/** Issue #332: bounded, cursor-paginated read of pending applications, oldest
 * first (`created_at ASC, id ASC`). */
export async function listPendingProviderApplicationsPage(
  db: Db,
  options: { limit: number; after?: TimestampIdCursorKey },
): Promise<{ rows: ProviderApplicationRow[]; hasMore: boolean }> {
  const { limit, after } = options;
  const baseWhere = eq(providerApplications.state, "pending");
  const whereClause = after
    ? and(
        baseWhere,
        or(
          gt(providerApplications.createdAt, after.ts),
          and(eq(providerApplications.createdAt, after.ts), gt(providerApplications.id, after.id)),
        ),
      )
    : baseWhere;

  const rows = await db
    .select()
    .from(providerApplications)
    .where(whereClause)
    .orderBy(asc(providerApplications.createdAt), asc(providerApplications.id))
    .limit(limit + 1);

  const hasMore = rows.length > limit;
  return { rows: hasMore ? rows.slice(0, limit) : rows, hasMore };
}

export interface ProviderApplicationEditValues {
  name: string;
  title: string;
  categoryId: string;
  serviceDescription: string;
  sessionFormat: string;
  sessionLengthMinutes: number;
  /** Integer string, smallest unit (AD-7). */
  sessionPriceAmount: string;
  depositRateBps: number;
  cancellationWindowHours: number;
}

/** Corrects a still-pending application in place. Returns `false` when an
 * admin decided it first (or it does not exist), so an edit can never
 * overwrite an approved or rejected application. */
export async function updatePendingProviderApplication(
  db: Db,
  id: string,
  values: ProviderApplicationEditValues,
): Promise<boolean> {
  const result = await db
    .update(providerApplications)
    .set(values)
    .where(and(eq(providerApplications.id, id), eq(providerApplications.state, "pending")));
  return result.changes > 0;
}

/** Sets (or, with `null`, clears) the admin-only note on a still-pending
 * application. Returns `false` when it was decided first or does not
 * exist, so a note can never be written onto a decided application. */
export function setPendingProviderApplicationAdminNoteSync(db: DbOrTx, id: string, note: string | null): boolean {
  const result = db
    .update(providerApplications)
    .set({ adminNote: note })
    .where(and(eq(providerApplications.id, id), eq(providerApplications.state, "pending")))
    .run();
  return result.changes > 0;
}

export interface ProviderApplicationDecision {
  state: Exclude<ProviderApplicationState, "pending">;
  decisionByWallet: string;
  decisionAt: number;
  rejectionReason?: string;
}

/** Records a decision on a still-pending application only; returns `false`
 * when the row was already decided (or does not exist), so a second admin
 * click can never overwrite the first decision. */
export async function decideProviderApplication(db: Db, id: string, decision: ProviderApplicationDecision): Promise<boolean> {
  return decideProviderApplicationSync(db, id, decision);
}

export function decideProviderApplicationSync(db: DbOrTx, id: string, decision: ProviderApplicationDecision): boolean {
  const result = db
    .update(providerApplications)
    .set({
      state: decision.state,
      decisionByWallet: decision.decisionByWallet,
      decisionAt: decision.decisionAt,
      rejectionReason: decision.rejectionReason ?? null,
    })
    .where(and(eq(providerApplications.id, id), eq(providerApplications.state, "pending")))
    .run();
  return result.changes > 0;
}
