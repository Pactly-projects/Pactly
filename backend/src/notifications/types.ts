/**
 * Core types and privacy guards for the notification transport and email
 * rendering pipeline (Issue #364).
 */
import type { EmailDisableReason, NotificationKind, NotificationLocale } from "../db/schema.js";
import type { CalendarEscrowPath } from "../services/calendar.js";

export type { EmailDisableReason, NotificationKind, NotificationLocale };

/** Notification kinds that attach an `.ics` calendar file built by the shared calendar module. */
export const CALENDAR_ATTACHMENT_KINDS: ReadonlySet<NotificationKind> = new Set<NotificationKind>([
  "booking_locked",
  "booking_rescheduled",
  "booking_cancelled",
]);

export interface EmailAttachment {
  filename: string;
  contentType: string;
  content: string;
  method?: "REQUEST" | "CANCEL";
}

export interface EmailMessage {
  to: string;
  from: string;
  subject: string;
  text: string;
  html: string;
  headers: Record<string, string>;
  attachments: EmailAttachment[];
}

export type TransportDeliveryResult =
  | { status: "delivered"; providerMessageId?: string }
  | { status: "temporary_failure"; retryAfterSeconds?: number; error: string }
  | { status: "permanent_failure"; bounceType?: EmailDisableReason; error: string };

/**
 * Notification transport interface implemented by outbound email transports
 * (SMTP, HTTP email provider, and the development log-only transport).
 */
export interface NotificationTransport {
  readonly name: string;
  send(message: EmailMessage): Promise<TransportDeliveryResult>;
}

/**
 * Sanitized booking notification payload.
 *
 * Intentionally omits intake answers, private notes (`note`, `lateNote`) and
 * full Stellar wallet addresses so no template or transport can ever leak them.
 */
export interface BookingNotificationPayload {
  bookingId: string;
  providerProfileId: string;
  shopName: string;
  /** UTC epoch seconds for the appointment start time, if assigned. */
  startsAt: number | null;
  /** Previous appointment start time (UTC epoch seconds) for reschedules. */
  previousStartsAt?: number | null;
  /** Session duration in minutes. */
  durationMinutes: number;
  /** Shop IANA timezone (e.g. `"Europe/Istanbul"`). */
  shopTimezone: string;
  /** Session format (e.g. `"in-person"`, `"online"`). */
  sessionFormat?: string | null;
  /** Shop location (used for in-person ICS `LOCATION` and display). */
  location?: string | null;
  /** Escrow path backing this booking. */
  escrowPath?: CalendarEscrowPath;
  /** Monotonic calendar revision counter (`SEQUENCE`). */
  calendarRevision?: number;
  /** Reminder alarm offset in minutes before appointment start. */
  reminderMinutesBefore?: number | null;
  /** Who is receiving this email (`"client"` or `"provider"`). */
  audience?: "client" | "provider";
  /** Optional short masked counterparty label (e.g. `GABC…WXYZ`), never a full address. */
  counterpartyLabel?: string | null;
  /** Waitlist date (`YYYY-MM-DD`) when `kind === "waitlist_slot_offered"`. */
  waitlistDate?: string | null;
  /** Hold expiry UTC epoch seconds when `kind === "hold_expiring"`. */
  holdExpiresAt?: number | null;
  /** Dispute resolution outcome label (`"refund-client"` | `"pay-provider"`) when `kind === "dispute_resolved"`. */
  disputeOutcome?: "refund-client" | "pay-provider" | null;
  /** Optional proof URL for released bookings. */
  proofUrl?: string | null;
  /** Timestamp for DTSTAMP (UTC epoch seconds). */
  updatedAt?: number;
}

/** Matches any full 56-character Stellar public key, contract ID, or secret seed. */
const FULL_STELLAR_ADDRESS_PATTERN = /\b[GCS][A-Z2-7]{55}\b/g;

/** Forbidden keys that must never appear in a notification payload. */
const FORBIDDEN_PAYLOAD_KEYS = new Set([
  "intakeAnswers",
  "intake_answers",
  "note",
  "lateNote",
  "late_note",
  "privateNote",
  "private_note",
  "clientWalletAddress",
  "providerWalletAddress",
  "walletAddress",
  "encryptedSecret",
]);

export class SensitiveNotificationContentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SensitiveNotificationContentError";
  }
}

/**
 * Strips any accidental sensitive keys and asserts that no full Stellar wallet
 * address (`G...`, `C...`, `S...`) appears in the payload or rendered message.
 */
export function sanitizeBookingPayload(raw: BookingNotificationPayload): BookingNotificationPayload {
  const input = raw as unknown as Record<string, unknown>;
  for (const forbidden of FORBIDDEN_PAYLOAD_KEYS) {
    if (forbidden in input && input[forbidden] !== undefined && input[forbidden] !== null) {
      throw new SensitiveNotificationContentError(
        `Notification payload must not contain forbidden sensitive field "${forbidden}".`,
      );
    }
  }

  const sanitized: BookingNotificationPayload = {
    bookingId: raw.bookingId,
    providerProfileId: raw.providerProfileId,
    shopName: raw.shopName,
    startsAt: raw.startsAt,
    previousStartsAt: raw.previousStartsAt ?? null,
    durationMinutes: raw.durationMinutes,
    shopTimezone: raw.shopTimezone,
    sessionFormat: raw.sessionFormat ?? null,
    location: raw.location ?? null,
    escrowPath: raw.escrowPath ?? "trustless-work",
    calendarRevision: raw.calendarRevision ?? 0,
    reminderMinutesBefore: raw.reminderMinutesBefore ?? null,
    audience: raw.audience ?? "client",
    counterpartyLabel: raw.counterpartyLabel ?? null,
    waitlistDate: raw.waitlistDate ?? null,
    holdExpiresAt: raw.holdExpiresAt ?? null,
    disputeOutcome: raw.disputeOutcome ?? null,
    proofUrl: raw.proofUrl ?? null,
    updatedAt: raw.updatedAt,
  };

  assertNoFullWalletAddress(JSON.stringify(sanitized), "notification payload");
  return sanitized;
}

export function assertNoFullWalletAddress(content: string, context: string): void {
  FULL_STELLAR_ADDRESS_PATTERN.lastIndex = 0;
  if (FULL_STELLAR_ADDRESS_PATTERN.test(content)) {
    throw new SensitiveNotificationContentError(
      `Refusing to send ${context}: contains a full Stellar address.`,
    );
  }
}

/** Standard email syntax validation matching `RELEASE_MAILTO_EMAIL_REGEX` plus length bounds. */
export const NOTIFICATION_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeAndValidateEmail(raw: string): string | null {
  const trimmed = raw.trim();
  if (trimmed.length === 0 || trimmed.length > 254) return null;
  if (/[\r\n]/.test(trimmed)) return null;
  if (!NOTIFICATION_EMAIL_REGEX.test(trimmed)) return null;
  return trimmed;
}
