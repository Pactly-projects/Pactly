/**
 * Booking email notification service (Issue #364):
 * - Email address registration, single-use confirmation, address-change token
 *   cancellation, and confirmation rate limiting (for both clients and shops).
 * - Per-kind notification preferences and signed one-click unsubscribe.
 * - Signed language-switch link for recipients whose language is unknown.
 * - Provider bounce/complaint webhook processing (disables address + surfaces
 *   in-app notice).
 * - Durable outbound notification queue delivery with retry, exponential
 *   backoff, abandonment, and strict enforcement that unconfirmed/disabled
 *   addresses never receive booking notifications.
 */
import { randomBytes } from "node:crypto";

import type { Db } from "../db/client.js";
import {
  consumeEmailConfirmationTokenSync,
  disableNotificationEmailByWalletSync,
  disableNotificationEmailsByAddressSync,
  enqueueOutboundNotificationSync,
  getNotificationEmailByWallet,
  getNotificationPreferencesMap,
  listDueOutboundNotifications,
  markOutboundNotificationState,
  setNotificationPreference,
  setNotificationPreferencesBulkSync,
  updateNotificationEmailLocale,
  upsertNotificationEmailWithTokenSync,
  type ConfirmEmailTokenResult,
  type NotificationEmailRow,
} from "../db/notifications.js";
import {
  NOTIFICATION_KINDS,
  NOTIFICATION_LOCALES,
  type EmailDisableReason,
  type NotificationKind,
  type NotificationLocale,
} from "../db/schema.js";
import { RateLimitStore } from "../http/rateLimit.js";
import { renderBookingNotificationEmail, renderEmailConfirmationMessage } from "./templates.js";
import {
  createLocaleSwitchToken,
  createUnsubscribeToken,
  generateConfirmationToken,
  hashConfirmationToken,
  verifyLocaleSwitchToken,
  verifyUnsubscribeToken,
} from "./tokens.js";
import {
  normalizeAndValidateEmail,
  sanitizeBookingPayload,
  type BookingNotificationPayload,
  type NotificationTransport,
} from "./types.js";

export const DEFAULT_CONFIRMATION_TTL_SECONDS = 24 * 60 * 60; // 24 hours
export const DEFAULT_MAX_DELIVERY_ATTEMPTS = 5;
export const DEFAULT_BASE_BACKOFF_SECONDS = 30;

export class InvalidNotificationEmailError extends Error {
  constructor(message = "Please enter a valid email address.") {
    super(message);
    this.name = "InvalidNotificationEmailError";
  }
}

export class InvalidNotificationLocaleError extends Error {
  constructor(message = "Language must be 'en' or 'tr'.") {
    super(message);
    this.name = "InvalidNotificationLocaleError";
  }
}

export class EmailConfirmationRateLimitError extends Error {
  readonly retryAfterSeconds: number;
  constructor(retryAfterSeconds: number) {
    super("Too many confirmation emails requested. Please wait before trying again.");
    this.name = "EmailConfirmationRateLimitError";
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export class NoNotificationEmailError extends Error {
  constructor(message = "No email address is on file for this account.") {
    super(message);
    this.name = "NoNotificationEmailError";
  }
}

export interface EmailNotificationServiceOptions {
  transport: NotificationTransport;
  from: string;
  appBaseUrl: string;
  signingSecret: string;
  confirmationTtlSeconds?: number;
  confirmRateLimitMax?: number;
  confirmRateLimitWindowSeconds?: number;
  confirmRateLimitStore?: RateLimitStore;
  maxDeliveryAttempts?: number;
  baseBackoffSeconds?: number;
  now?: () => number;
}

export interface NotificationEmailStatusView {
  email: string | null;
  locale: NotificationLocale | null;
  verified: boolean;
  verifiedAt: number | null;
  disabled: boolean;
  disabledReason: EmailDisableReason | null;
  disabledAt: number | null;
  /** Human-readable notice shown in the app when an address was disabled or awaiting confirmation. */
  notice: string | null;
  preferences: Record<NotificationKind, boolean>;
}

export function buildEmailNotice(row: NotificationEmailRow | undefined): string | null {
  if (!row) return null;
  if (row.disabledAt !== null) {
    if (row.disabledReason === "complaint") {
      return "Email notifications were disabled because a spam complaint was reported for this address. Add a working email address to re-enable notifications.";
    }
    return "Email notifications were disabled because messages to this address bounced. Update and confirm a working email address to re-enable notifications.";
  }
  if (row.verifiedAt === null) {
    return "Check your inbox and click the single-use confirmation link before booking notifications can be sent.";
  }
  return null;
}

export function isEmailDeliverable(row: NotificationEmailRow | undefined): row is NotificationEmailRow {
  return Boolean(row && row.verifiedAt !== null && row.disabledAt === null);
}

export function computeBackoffSeconds(attemptCount: number, baseSeconds: number = DEFAULT_BASE_BACKOFF_SECONDS): number {
  const exponent = Math.max(0, attemptCount - 1);
  return Math.min(baseSeconds * 2 ** exponent, 3600);
}

export class EmailNotificationService {
  private readonly transport: NotificationTransport;
  private readonly from: string;
  private readonly appBaseUrl: string;
  private readonly signingSecret: string;
  private readonly confirmationTtlSeconds: number;
  private readonly confirmRateLimitMax: number;
  private readonly confirmRateLimitWindowSeconds: number;
  private readonly confirmRateLimitStore: RateLimitStore;
  private readonly maxDeliveryAttempts: number;
  private readonly baseBackoffSeconds: number;
  private readonly now: () => number;

  constructor(options: EmailNotificationServiceOptions) {
    this.transport = options.transport;
    this.from = options.from;
    this.appBaseUrl = options.appBaseUrl.replace(/\/+$/, "");
    this.signingSecret = options.signingSecret;
    this.confirmationTtlSeconds = options.confirmationTtlSeconds ?? DEFAULT_CONFIRMATION_TTL_SECONDS;
    this.confirmRateLimitMax = options.confirmRateLimitMax ?? 5;
    this.confirmRateLimitWindowSeconds = options.confirmRateLimitWindowSeconds ?? 3600;
    this.confirmRateLimitStore = options.confirmRateLimitStore ?? new RateLimitStore();
    this.maxDeliveryAttempts = options.maxDeliveryAttempts ?? DEFAULT_MAX_DELIVERY_ATTEMPTS;
    this.baseBackoffSeconds = options.baseBackoffSeconds ?? DEFAULT_BASE_BACKOFF_SECONDS;
    this.now = options.now ?? (() => Math.floor(Date.now() / 1000));
  }

  private checkConfirmationRateLimit(walletAddress: string, clientIp?: string): void {
    const nowMs = this.now() * 1000;
    const windowMs = this.confirmRateLimitWindowSeconds * 1000;

    const walletHit = this.confirmRateLimitStore.hit(`confirm:wallet:${walletAddress}`, windowMs, nowMs);
    if (walletHit.count > this.confirmRateLimitMax) {
      const retryAfter = Math.max(1, Math.ceil((walletHit.resetAtMs - nowMs) / 1000));
      throw new EmailConfirmationRateLimitError(retryAfter);
    }
    if (clientIp && clientIp !== "unknown") {
      const ipHit = this.confirmRateLimitStore.hit(`confirm:ip:${clientIp}`, windowMs, nowMs);
      if (ipHit.count > this.confirmRateLimitMax * 2) {
        const retryAfter = Math.max(1, Math.ceil((ipHit.resetAtMs - nowMs) / 1000));
        throw new EmailConfirmationRateLimitError(retryAfter);
      }
    }
  }

  async getStatus(db: Db, walletAddress: string): Promise<NotificationEmailStatusView> {
    const [row, preferences] = await Promise.all([
      getNotificationEmailByWallet(db, walletAddress),
      getNotificationPreferencesMap(db, walletAddress),
    ]);
    return {
      email: row?.email ?? null,
      locale: row?.locale ?? null,
      verified: Boolean(row && row.verifiedAt !== null && row.disabledAt === null),
      verifiedAt: row?.verifiedAt ?? null,
      disabled: Boolean(row && row.disabledAt !== null),
      disabledReason: row?.disabledReason ?? null,
      disabledAt: row?.disabledAt ?? null,
      notice: buildEmailNotice(row),
      preferences,
    };
  }

  /**
   * Adds or updates a wallet's notification email and sends the single-use
   * confirmation link. Changing an address cancels all pending confirmation
   * tokens for the previous address.
   */
  async setEmail(
    db: Db,
    walletAddress: string,
    rawEmail: string,
    options: { locale?: NotificationLocale | null; clientIp?: string } = {},
  ): Promise<{
    status: NotificationEmailStatusView;
    confirmationSent: boolean;
    cancelledPreviousTokens: number;
    /** Returned only to tests / internal callers when needed; never exposed over HTTP. */
    confirmationToken?: string;
  }> {
    const email = normalizeAndValidateEmail(rawEmail);
    if (!email) {
      throw new InvalidNotificationEmailError();
    }
    if (
      options.locale !== undefined &&
      options.locale !== null &&
      !(NOTIFICATION_LOCALES as readonly string[]).includes(options.locale)
    ) {
      throw new InvalidNotificationLocaleError();
    }

    const existing = await getNotificationEmailByWallet(db, walletAddress);
    const sameAlreadyVerified =
      existing !== undefined &&
      existing.email.trim().toLowerCase() === email.toLowerCase() &&
      existing.verifiedAt !== null &&
      existing.disabledAt === null;

    if (sameAlreadyVerified) {
      if (options.locale !== undefined && options.locale !== null && options.locale !== existing.locale) {
        await updateNotificationEmailLocale(db, walletAddress, options.locale, this.now());
      }
      return {
        status: await this.getStatus(db, walletAddress),
        confirmationSent: false,
        cancelledPreviousTokens: 0,
      };
    }

    this.checkConfirmationRateLimit(walletAddress, options.clientIp);

    const now = this.now();
    const { rawToken, tokenHash } = generateConfirmationToken();
    const effectiveLocale =
      options.locale !== undefined ? options.locale : (existing?.locale ?? null);

    const result = upsertNotificationEmailWithTokenSync(db, {
      walletAddress,
      email,
      locale: effectiveLocale,
      tokenHash,
      tokenExpiresAt: now + this.confirmationTtlSeconds,
      now,
    });

    const confirmUrl = `${this.appBaseUrl}/notifications/email/confirm?token=${encodeURIComponent(rawToken)}`;
    const switchToTurkishUrl =
      effectiveLocale === null
        ? `${this.appBaseUrl}/notifications/locale?token=${encodeURIComponent(
            createLocaleSwitchToken(walletAddress, "tr", this.signingSecret, now),
          )}`
        : null;

    const confirmationEmail = renderEmailConfirmationMessage({
      to: email,
      from: this.from,
      locale: effectiveLocale,
      confirmUrl,
      expiresInHours: Math.max(1, Math.round(this.confirmationTtlSeconds / 3600)),
      switchToTurkishUrl,
    });

    await this.transport.send(confirmationEmail);

    return {
      status: await this.getStatus(db, walletAddress),
      confirmationSent: true,
      cancelledPreviousTokens: result.cancelledPreviousTokens,
      confirmationToken: rawToken,
    };
  }

  /** Re-sends a fresh single-use confirmation link for an unconfirmed address. */
  async resendConfirmation(
    db: Db,
    walletAddress: string,
    options: { clientIp?: string } = {},
  ): Promise<{ status: NotificationEmailStatusView; confirmationSent: boolean; confirmationToken?: string }> {
    const existing = await getNotificationEmailByWallet(db, walletAddress);
    if (!existing) {
      throw new NoNotificationEmailError();
    }
    if (existing.verifiedAt !== null && existing.disabledAt === null) {
      return {
        status: await this.getStatus(db, walletAddress),
        confirmationSent: false,
      };
    }
    const res = await this.setEmail(db, walletAddress, existing.email, {
      locale: existing.locale,
      clientIp: options.clientIp,
    });
    return {
      status: res.status,
      confirmationSent: res.confirmationSent,
      confirmationToken: res.confirmationToken,
    };
  }

  /** Consumes a single-use confirmation token and marks the address verified. */
  confirmEmail(db: Db, rawToken: string): ConfirmEmailTokenResult {
    if (!rawToken || rawToken.trim() === "") {
      return { status: "not_found" };
    }
    const tokenHash = hashConfirmationToken(rawToken.trim());
    return consumeEmailConfirmationTokenSync(db, tokenHash, this.now());
  }

  /** Updates per-kind preferences and/or language for a signed-in wallet. */
  async updatePreferences(
    db: Db,
    walletAddress: string,
    input: {
      preferences?: Partial<Record<NotificationKind, boolean>>;
      locale?: NotificationLocale;
    },
  ): Promise<NotificationEmailStatusView> {
    const now = this.now();
    if (input.locale !== undefined) {
      if (!(NOTIFICATION_LOCALES as readonly string[]).includes(input.locale)) {
        throw new InvalidNotificationLocaleError();
      }
      await updateNotificationEmailLocale(db, walletAddress, input.locale, now);
    }
    if (input.preferences) {
      const filtered: Partial<Record<NotificationKind, boolean>> = {};
      for (const kind of NOTIFICATION_KINDS) {
        if (typeof input.preferences[kind] === "boolean") {
          filtered[kind] = input.preferences[kind];
        }
      }
      setNotificationPreferencesBulkSync(db, walletAddress, filtered, now);
    }
    return this.getStatus(db, walletAddress);
  }

  /** Processes a one-click RFC 8058 unsubscribe token (no auth required). */
  async unsubscribeByToken(
    db: Db,
    token: string,
  ): Promise<{ ok: true; walletAddress: string; kind: NotificationKind } | { ok: false }> {
    const verified = verifyUnsubscribeToken(token, this.signingSecret);
    if (!verified) return { ok: false };
    await setNotificationPreference(db, verified.walletAddress, verified.kind, false, this.now());
    return { ok: true, walletAddress: verified.walletAddress, kind: verified.kind };
  }

  /** Processes a signed language-switch token from an unknown-locale email. */
  async switchLocaleByToken(
    db: Db,
    token: string,
  ): Promise<{ ok: true; locale: NotificationLocale } | { ok: false }> {
    const verified = verifyLocaleSwitchToken(token, this.signingSecret);
    if (!verified) return { ok: false };
    const updated = await updateNotificationEmailLocale(
      db,
      verified.walletAddress,
      verified.targetLocale,
      this.now(),
    );
    if (!updated) return { ok: false };
    return { ok: true, locale: verified.targetLocale };
  }

  /**
   * Handles a verified provider bounce or complaint webhook event.
   * Hard bounces and complaints immediately disable the address so no further
   * mail is sent and the user sees a notice in the app. Soft/transient bounces
   * are ignored (address remains enabled).
   */
  handleProviderWebhookEvent(
    db: Db,
    event: {
      type: "bounce" | "complaint" | "soft_bounce";
      email: string;
      reason?: string | null;
    },
  ): { disabledWallets: string[]; ignored: boolean } {
    if (event.type === "soft_bounce") {
      return { disabledWallets: [], ignored: true };
    }
    const email = normalizeAndValidateEmail(event.email);
    if (!email) {
      return { disabledWallets: [], ignored: true };
    }
    const sanitizedDetail = event.reason ? event.reason.trim().slice(0, 200) : null;
    const result = disableNotificationEmailsByAddressSync(
      db,
      email,
      event.type,
      sanitizedDetail,
      this.now(),
    );
    return { disabledWallets: result.disabledWallets, ignored: false };
  }

  /** Enqueues a sanitized booking notification idempotently. */
  enqueueBookingNotification(
    db: Db,
    input: {
      idempotencyKey: string;
      recipientWallet: string;
      kind: NotificationKind;
      payload: BookingNotificationPayload;
      scheduledFor?: number;
    },
  ): { enqueued: boolean; id: string } {
    const sanitized = sanitizeBookingPayload(input.payload);
    const now = this.now();
    return enqueueOutboundNotificationSync(db, {
      id: randomBytes(16).toString("hex"),
      idempotencyKey: input.idempotencyKey,
      recipientWallet: input.recipientWallet,
      kind: input.kind,
      bookingId: sanitized.bookingId,
      payload: JSON.stringify(sanitized),
      nextAttemptAt: input.scheduledFor ?? now,
      now,
    });
  }

  /**
   * Delivers due outbound notifications through the configured email transport.
   *
   * Enforces:
   * - Unconfirmed or disabled addresses are NEVER emailed (marked `skipped`).
   * - Per-kind unsubscribe preferences are respected (marked `skipped`).
   * - Temporary failures retry with exponential backoff until `maxDeliveryAttempts`,
   *   then transition to `abandoned`.
   * - Permanent bounce/complaint failures disable the recipient's email address
   *   immediately so the app surfaces a notice.
   */
  async deliverDueNotifications(
    db: Db,
    limit: number = 50,
  ): Promise<{
    delivered: number;
    retried: number;
    failed: number;
    abandoned: number;
    skipped: number;
  }> {
    const now = this.now();
    const due = await listDueOutboundNotifications(db, now, limit);
    const summary = { delivered: 0, retried: 0, failed: 0, abandoned: 0, skipped: 0 };

    for (const row of due) {
      const emailRow = await getNotificationEmailByWallet(db, row.recipientWallet);
      if (!emailRow || emailRow.verifiedAt === null || emailRow.disabledAt !== null) {
        const skipReason = !emailRow
          ? "no_email_address"
          : emailRow.disabledAt !== null
            ? `email_disabled:${emailRow.disabledReason ?? "unknown"}`
            : "email_unconfirmed";
        await markOutboundNotificationState(db, row.id, {
          state: "skipped",
          lastError: skipReason,
          updatedAt: now,
        });
        summary.skipped += 1;
        continue;
      }

      const prefs = await getNotificationPreferencesMap(db, row.recipientWallet);
      if (!prefs[row.kind]) {
        await markOutboundNotificationState(db, row.id, {
          state: "skipped",
          lastError: `unsubscribed:${row.kind}`,
          updatedAt: now,
        });
        summary.skipped += 1;
        continue;
      }

      let payload: BookingNotificationPayload;
      try {
        payload = sanitizeBookingPayload(JSON.parse(row.payload) as BookingNotificationPayload);
      } catch (err) {
        await markOutboundNotificationState(db, row.id, {
          state: "failed",
          attemptCount: row.attemptCount + 1,
          lastError: err instanceof Error ? err.message : String(err),
          updatedAt: now,
        });
        summary.failed += 1;
        continue;
      }

      const unsubscribeToken = createUnsubscribeToken(
        row.recipientWallet,
        row.kind,
        this.signingSecret,
        now,
      );
      const unsubscribeUrl = `${this.appBaseUrl}/notifications/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`;
      const switchToTurkishUrl =
        emailRow.locale === null
          ? `${this.appBaseUrl}/notifications/locale?token=${encodeURIComponent(
              createLocaleSwitchToken(row.recipientWallet, "tr", this.signingSecret, now),
            )}`
          : null;

      const emailMessage = renderBookingNotificationEmail({
        to: emailRow.email,
        from: this.from,
        kind: row.kind,
        locale: emailRow.locale,
        payload,
        appBaseUrl: this.appBaseUrl,
        unsubscribeUrl,
        switchToTurkishUrl,
      });

      const attemptCount = row.attemptCount + 1;
      const result = await this.transport.send(emailMessage);

      if (result.status === "delivered") {
        await markOutboundNotificationState(db, row.id, {
          state: "delivered",
          attemptCount,
          lastError: null,
          updatedAt: now,
        });
        summary.delivered += 1;
      } else if (result.status === "temporary_failure") {
        if (attemptCount >= this.maxDeliveryAttempts) {
          await markOutboundNotificationState(db, row.id, {
            state: "abandoned",
            attemptCount,
            lastError: result.error,
            updatedAt: now,
          });
          summary.abandoned += 1;
        } else {
          const delay =
            result.retryAfterSeconds ?? computeBackoffSeconds(attemptCount, this.baseBackoffSeconds);
          await markOutboundNotificationState(db, row.id, {
            state: "pending",
            attemptCount,
            nextAttemptAt: now + delay,
            lastError: result.error,
            updatedAt: now,
          });
          summary.retried += 1;
        }
      } else {
        await markOutboundNotificationState(db, row.id, {
          state: "failed",
          attemptCount,
          lastError: result.error,
          updatedAt: now,
        });
        if (result.bounceType) {
          disableNotificationEmailByWalletSync(
            db,
            row.recipientWallet,
            result.bounceType,
            result.error.slice(0, 200),
            now,
          );
        }
        summary.failed += 1;
      }
    }

    return summary;
  }
}
