/**
 * Database queries for verified notification emails, single-use confirmation
 * tokens, per-kind notification preferences and the outbound notification queue.
 */
import { and, asc, eq, isNull, lte, sql } from "drizzle-orm";

import type { Db } from "./client.js";
import {
  emailConfirmationTokens,
  NOTIFICATION_KINDS,
  notificationEmails,
  notificationPreferences,
  outboundNotifications,
  type EmailDisableReason,
  type NotificationKind,
  type NotificationLocale,
  type OutboundNotificationState,
} from "./schema.js";

export type NotificationEmailRow = typeof notificationEmails.$inferSelect;
export type EmailConfirmationTokenRow = typeof emailConfirmationTokens.$inferSelect;
export type NotificationPreferenceRow = typeof notificationPreferences.$inferSelect;
export type OutboundNotificationRow = typeof outboundNotifications.$inferSelect;

export async function getNotificationEmailByWallet(
  db: Db,
  walletAddress: string,
): Promise<NotificationEmailRow | undefined> {
  const [row] = await db
    .select()
    .from(notificationEmails)
    .where(eq(notificationEmails.walletAddress, walletAddress))
    .limit(1);
  return row;
}

export async function listNotificationEmailsByAddress(
  db: Db,
  email: string,
): Promise<NotificationEmailRow[]> {
  const normalized = email.trim().toLowerCase();
  return db
    .select()
    .from(notificationEmails)
    .where(sql`LOWER(${notificationEmails.email}) = ${normalized}`);
}

export interface UpsertNotificationEmailInput {
  walletAddress: string;
  email: string;
  locale: NotificationLocale | null;
  tokenHash: string;
  tokenExpiresAt: number;
  now: number;
}

export interface UpsertNotificationEmailResult {
  row: NotificationEmailRow;
  cancelledPreviousTokens: number;
  emailChanged: boolean;
}

/**
 * Sets or changes a wallet's notification email inside one transaction.
 * Changing an address cancels all pending confirmation tokens for the previous
 * address and resets `verifiedAt` to null so no booking notification is sent
 * until the new address is confirmed via the single-use link.
 */
export function upsertNotificationEmailWithTokenSync(
  db: Db,
  input: UpsertNotificationEmailInput,
): UpsertNotificationEmailResult {
  return db.transaction((tx) => {
    const existing = tx
      .select()
      .from(notificationEmails)
      .where(eq(notificationEmails.walletAddress, input.walletAddress))
      .get();

    const normalizedNew = input.email.trim();
    const emailChanged =
      existing !== undefined &&
      existing.email.trim().toLowerCase() !== normalizedNew.toLowerCase();

    let cancelledPreviousTokens = 0;
    if (existing) {
      // Cancel pending confirmations for any older address (or prior tokens
      // whenever the user changes their address).
      if (emailChanged) {
        const res = tx
          .update(emailConfirmationTokens)
          .set({ cancelledAt: input.now })
          .where(
            and(
              eq(emailConfirmationTokens.walletAddress, input.walletAddress),
              isNull(emailConfirmationTokens.consumedAt),
              isNull(emailConfirmationTokens.cancelledAt),
            ),
          )
          .run();
        cancelledPreviousTokens = res.changes;
      }

      tx.update(notificationEmails)
        .set({
          email: normalizedNew,
          locale: input.locale !== undefined ? input.locale : existing.locale,
          // Always require confirmation for a new or re-submitted address unless
          // already verified and enabled for the exact same address.
          verifiedAt:
            !emailChanged && existing.verifiedAt !== null && existing.disabledAt === null
              ? existing.verifiedAt
              : null,
          disabledAt: null,
          disabledReason: null,
          disabledDetail: null,
          updatedAt: input.now,
        })
        .where(eq(notificationEmails.walletAddress, input.walletAddress))
        .run();
    } else {
      tx.insert(notificationEmails)
        .values({
          walletAddress: input.walletAddress,
          email: normalizedNew,
          locale: input.locale,
          verifiedAt: null,
          disabledAt: null,
          disabledReason: null,
          disabledDetail: null,
          updatedAt: input.now,
        })
        .run();
    }

    tx.insert(emailConfirmationTokens)
      .values({
        tokenHash: input.tokenHash,
        walletAddress: input.walletAddress,
        email: normalizedNew,
        expiresAt: input.tokenExpiresAt,
        consumedAt: null,
        cancelledAt: null,
        createdAt: input.now,
      })
      .run();

    const updated = tx
      .select()
      .from(notificationEmails)
      .where(eq(notificationEmails.walletAddress, input.walletAddress))
      .get()!;

    return {
      row: updated,
      cancelledPreviousTokens,
      emailChanged,
    };
  });
}

export async function updateNotificationEmailLocale(
  db: Db,
  walletAddress: string,
  locale: NotificationLocale,
  now: number,
): Promise<boolean> {
  const result = await db
    .update(notificationEmails)
    .set({ locale, updatedAt: now })
    .where(eq(notificationEmails.walletAddress, walletAddress))
    .run();
  return result.changes > 0;
}

export type ConfirmEmailTokenResult =
  | { status: "confirmed"; walletAddress: string; email: string; locale: NotificationLocale | null }
  | { status: "not_found" }
  | { status: "already_used" }
  | { status: "cancelled" }
  | { status: "expired" }
  | { status: "address_changed" };

/**
 * Atomically verifies and consumes a single-use email confirmation token.
 * Rejects tokens that were already used, cancelled (because the user changed
 * their email address), expired, or no longer match the wallet's current email.
 */
export function consumeEmailConfirmationTokenSync(
  db: Db,
  tokenHash: string,
  now: number,
): ConfirmEmailTokenResult {
  return db.transaction((tx) => {
    const tokenRow = tx
      .select()
      .from(emailConfirmationTokens)
      .where(eq(emailConfirmationTokens.tokenHash, tokenHash))
      .get();

    if (!tokenRow) {
      return { status: "not_found" };
    }
    if (tokenRow.cancelledAt !== null) {
      return { status: "cancelled" };
    }
    if (tokenRow.consumedAt !== null) {
      return { status: "already_used" };
    }
    if (tokenRow.expiresAt <= now) {
      return { status: "expired" };
    }

    const emailRow = tx
      .select()
      .from(notificationEmails)
      .where(eq(notificationEmails.walletAddress, tokenRow.walletAddress))
      .get();

    if (
      !emailRow ||
      emailRow.email.trim().toLowerCase() !== tokenRow.email.trim().toLowerCase()
    ) {
      tx.update(emailConfirmationTokens)
        .set({ cancelledAt: now })
        .where(eq(emailConfirmationTokens.tokenHash, tokenHash))
        .run();
      return { status: "address_changed" };
    }

    const consumed = tx
      .update(emailConfirmationTokens)
      .set({ consumedAt: now })
      .where(
        and(
          eq(emailConfirmationTokens.tokenHash, tokenHash),
          isNull(emailConfirmationTokens.consumedAt),
          isNull(emailConfirmationTokens.cancelledAt),
        ),
      )
      .run();

    if (consumed.changes !== 1) {
      return { status: "already_used" };
    }

    // Cancel any other pending tokens for this wallet now that it is verified.
    tx.update(emailConfirmationTokens)
      .set({ cancelledAt: now })
      .where(
        and(
          eq(emailConfirmationTokens.walletAddress, tokenRow.walletAddress),
          isNull(emailConfirmationTokens.consumedAt),
          isNull(emailConfirmationTokens.cancelledAt),
        ),
      )
      .run();

    tx.update(notificationEmails)
      .set({
        verifiedAt: now,
        disabledAt: null,
        disabledReason: null,
        disabledDetail: null,
        updatedAt: now,
      })
      .where(eq(notificationEmails.walletAddress, tokenRow.walletAddress))
      .run();

    return {
      status: "confirmed",
      walletAddress: tokenRow.walletAddress,
      email: emailRow.email,
      locale: emailRow.locale,
    };
  });
}

export function getConfirmationTokenByHash(
  db: Db,
  tokenHash: string,
): EmailConfirmationTokenRow | undefined {
  return db
    .select()
    .from(emailConfirmationTokens)
    .where(eq(emailConfirmationTokens.tokenHash, tokenHash))
    .get();
}

export function disableNotificationEmailsByAddressSync(
  db: Db,
  email: string,
  reason: EmailDisableReason,
  detail: string | null,
  now: number,
): { disabledWallets: string[] } {
  const normalized = email.trim().toLowerCase();
  return db.transaction((tx) => {
    const matches = tx
      .select()
      .from(notificationEmails)
      .where(sql`LOWER(${notificationEmails.email}) = ${normalized}`)
      .all();

    if (matches.length === 0) {
      return { disabledWallets: [] };
    }

    tx.update(notificationEmails)
      .set({
        disabledAt: now,
        disabledReason: reason,
        disabledDetail: detail,
        updatedAt: now,
      })
      .where(sql`LOWER(${notificationEmails.email}) = ${normalized}`)
      .run();

    return { disabledWallets: matches.map((row) => row.walletAddress) };
  });
}

export function disableNotificationEmailByWalletSync(
  db: Db,
  walletAddress: string,
  reason: EmailDisableReason,
  detail: string | null,
  now: number,
): boolean {
  const res = db
    .update(notificationEmails)
    .set({
      disabledAt: now,
      disabledReason: reason,
      disabledDetail: detail,
      updatedAt: now,
    })
    .where(eq(notificationEmails.walletAddress, walletAddress))
    .run();
  return res.changes > 0;
}

export async function getNotificationPreferencesMap(
  db: Db,
  walletAddress: string,
): Promise<Record<NotificationKind, boolean>> {
  const rows = await db
    .select()
    .from(notificationPreferences)
    .where(eq(notificationPreferences.walletAddress, walletAddress));

  const map = {} as Record<NotificationKind, boolean>;
  for (const kind of NOTIFICATION_KINDS) {
    map[kind] = true;
  }
  for (const row of rows) {
    map[row.kind] = row.enabled;
  }
  return map;
}

export async function setNotificationPreference(
  db: Db,
  walletAddress: string,
  kind: NotificationKind,
  enabled: boolean,
  now: number,
): Promise<void> {
  await db
    .insert(notificationPreferences)
    .values({ walletAddress, kind, enabled, updatedAt: now })
    .onConflictDoUpdate({
      target: [notificationPreferences.walletAddress, notificationPreferences.kind],
      set: { enabled, updatedAt: now },
    });
}

export function setNotificationPreferencesBulkSync(
  db: Db,
  walletAddress: string,
  updates: Partial<Record<NotificationKind, boolean>>,
  now: number,
): void {
  db.transaction((tx) => {
    for (const [kind, enabled] of Object.entries(updates) as Array<[NotificationKind, boolean | undefined]>) {
      if (enabled === undefined) continue;
      tx.insert(notificationPreferences)
        .values({ walletAddress, kind, enabled, updatedAt: now })
        .onConflictDoUpdate({
          target: [notificationPreferences.walletAddress, notificationPreferences.kind],
          set: { enabled, updatedAt: now },
        })
        .run();
    }
  });
}

export interface InsertOutboundNotificationInput {
  id: string;
  idempotencyKey: string;
  recipientWallet: string;
  kind: NotificationKind;
  bookingId: string | null;
  payload: string;
  nextAttemptAt: number;
  now: number;
}

export function enqueueOutboundNotificationSync(
  db: Db,
  input: InsertOutboundNotificationInput,
): { enqueued: boolean; id: string } {
  const res = db
    .insert(outboundNotifications)
    .values({
      id: input.id,
      idempotencyKey: input.idempotencyKey,
      recipientWallet: input.recipientWallet,
      kind: input.kind,
      bookingId: input.bookingId,
      payload: input.payload,
      state: "pending",
      attemptCount: 0,
      nextAttemptAt: input.nextAttemptAt,
      lastError: null,
      createdAt: input.now,
      updatedAt: input.now,
    })
    .onConflictDoNothing({ target: outboundNotifications.idempotencyKey })
    .run();

  return { enqueued: res.changes === 1, id: input.id };
}

export async function listDueOutboundNotifications(
  db: Db,
  now: number,
  limit: number = 50,
): Promise<OutboundNotificationRow[]> {
  return db
    .select()
    .from(outboundNotifications)
    .where(and(eq(outboundNotifications.state, "pending"), lte(outboundNotifications.nextAttemptAt, now)))
    .orderBy(asc(outboundNotifications.nextAttemptAt), asc(outboundNotifications.createdAt))
    .limit(limit);
}

export async function getOutboundNotificationById(
  db: Db,
  id: string,
): Promise<OutboundNotificationRow | undefined> {
  const [row] = await db
    .select()
    .from(outboundNotifications)
    .where(eq(outboundNotifications.id, id))
    .limit(1);
  return row;
}

export async function markOutboundNotificationState(
  db: Db,
  id: string,
  patch: {
    state: OutboundNotificationState;
    attemptCount?: number;
    nextAttemptAt?: number;
    lastError?: string | null;
    updatedAt: number;
  },
): Promise<void> {
  await db
    .update(outboundNotifications)
    .set(patch)
    .where(eq(outboundNotifications.id, id));
}
