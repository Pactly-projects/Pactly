/**
 * Shared RFC 5545 calendar module (Issue #352 / #364).
 *
 * Single place where VCALENDAR / VEVENT text is built for both the HTTP
 * `GET /bookings/:id/ics` download route and outbound email `.ics`
 * attachments (locked, rescheduled, and cancelled notifications).
 *
 * Guarantees:
 * - CRLF line endings (`\r\n`) throughout.
 * - Line folding at 75 UTF-8 octets on Unicode character boundaries (never
 *   splitting inside a multi-byte character).
 * - Proper RFC 5545 text escaping (`\\`, `\;`, `\,`, `\n`).
 * - Stable `UID`, monotonic `SEQUENCE`, UTC `DTSTART`/`DTEND`/`DTSTAMP`
 *   (the shop timezone is included only as a human-readable hint, never as a
 *   floating time).
 * - Never includes intake answers, private notes, or full wallet addresses.
 */
import { DEFAULT_PROVIDER_TIMEZONE, isValidTimeZone } from "./timezone.js";

export type CalendarEscrowPath = "trustless-work" | "pactly-contract";
export type CalendarEventStatus = "confirmed" | "cancelled";
export type CalendarAudience = "client" | "provider";

export interface BookingCalendarInput {
  bookingId: string;
  providerProfileId: string;
  shopName: string;
  /** UTC epoch seconds for appointment start. */
  startsAt: number;
  /** Appointment duration in minutes. */
  durationMinutes: number;
  /** Monotonic revision counter (0 for initial lock, incremented on reschedule/cancel). */
  sequence?: number;
  /** Event status: `"confirmed"` for locked/rescheduled/disputed, `"cancelled"` for cancelled/refunded. */
  status?: CalendarEventStatus;
  /** UTC epoch seconds for DTSTAMP (defaults to current time). */
  updatedAt?: number;
  /** Shop session format (e.g. `"in-person"`, `"online"`, `"hybrid"`). */
  sessionFormat?: string | null;
  /** Shop location (emitted as `LOCATION` for in-person/hybrid sessions). */
  location?: string | null;
  /** Shop IANA timezone used strictly as a human display hint. */
  shopTimezone?: string | null;
  /** Escrow path actually backing this booking. */
  escrowPath?: CalendarEscrowPath;
  /** Public base URL (e.g. `https://pactly.example`) used for the event URL. */
  appBaseUrl: string;
  /** Who receives this copy (`"client"` or `"provider"`). */
  audience?: CalendarAudience;
  /** Client wallet address — only a short masked label is ever included for providers. */
  clientWalletAddress?: string | null;
  /** Optional reminder alarm offset in minutes before start (omitted on cancellation). */
  reminderMinutesBefore?: number | null;
}

export interface BookingCalendarEntry {
  filename: string;
  contentType: string;
  method: "REQUEST" | "CANCEL";
  content: string;
}

/** Escapes TEXT property values per RFC 5545 §3.3.11. */
export function escapeIcsText(value: string): string {
  return value
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

/** Formats UTC epoch seconds as an RFC 5545 UTC DATE-TIME (`YYYYMMDDTHHMMSSZ`). */
export function formatIcsUtcTime(epochSeconds: number): string {
  const d = new Date(epochSeconds * 1000);
  const pad = (n: number): string => String(n).padStart(2, "0");
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
  );
}

/** Shortens a Stellar wallet address to `GABC…WXYZ` so full addresses never appear in ICS or email. */
export function shortWalletLabel(walletAddress: string): string {
  const trimmed = walletAddress.trim();
  if (trimmed.length <= 10) return trimmed;
  return `${trimmed.slice(0, 4)}…${trimmed.slice(-4)}`;
}

/**
 * Folds a single content line per RFC 5545 §3.1 so no line exceeds
 * `maxOctets` UTF-8 bytes (default 75). Iterates over Unicode code points so
 * multi-byte UTF-8 sequences (Turkish characters, emoji, etc.) are never split.
 */
export function foldIcsLine(line: string, maxOctets: number = 75): string {
  if (Buffer.byteLength(line, "utf8") <= maxOctets) {
    return line;
  }
  const chunks: string[] = [];
  let current = "";
  let currentOctets = 0;
  // First line gets `maxOctets`; continuation lines start with one space (1 octet).
  let limit = maxOctets;

  for (const ch of line) {
    const chOctets = Buffer.byteLength(ch, "utf8");
    if (currentOctets + chOctets > limit && current.length > 0) {
      chunks.push(current);
      current = ch;
      currentOctets = chOctets;
      limit = maxOctets - 1;
    } else {
      current += ch;
      currentOctets += chOctets;
    }
  }
  if (current.length > 0) {
    chunks.push(current);
  }
  return chunks.join("\r\n ");
}

function shouldIncludeLocation(sessionFormat: string | null | undefined, location: string | null | undefined): boolean {
  const trimmedLocation = location?.trim() ?? "";
  if (!trimmedLocation) return false;
  const normalizedFormat = (sessionFormat ?? "").trim().toLowerCase();
  if (!normalizedFormat) return true;
  return normalizedFormat !== "online" && normalizedFormat !== "remote" && normalizedFormat !== "virtual";
}

function describeEscrowPath(escrowPath: CalendarEscrowPath): string {
  return escrowPath === "pactly-contract"
    ? "Deposit held in escrow by the Pactly escrow contract."
    : "Deposit held in escrow by Trustless Work.";
}

/** Builds a complete RFC 5545 VCALENDAR entry for a booking. */
export function buildBookingCalendarEntry(input: BookingCalendarInput): BookingCalendarEntry {
  const status: CalendarEventStatus = input.status ?? "confirmed";
  const method: "REQUEST" | "CANCEL" = status === "cancelled" ? "CANCEL" : "REQUEST";
  const icsStatus = status === "cancelled" ? "CANCELLED" : "CONFIRMED";
  const sequence = Math.max(0, Math.floor(input.sequence ?? 0));
  const durationMinutes = Math.max(1, Math.floor(input.durationMinutes));
  const endsAt = input.startsAt + durationMinutes * 60;
  const dtstamp = formatIcsUtcTime(input.updatedAt ?? Math.floor(Date.now() / 1000));
  const shopName = input.shopName.trim() || input.providerProfileId;
  const shopTz =
    input.shopTimezone && isValidTimeZone(input.shopTimezone)
      ? input.shopTimezone
      : DEFAULT_PROVIDER_TIMEZONE;
  const escrowPath: CalendarEscrowPath = input.escrowPath ?? "trustless-work";
  const baseUrl = input.appBaseUrl.replace(/\/+$/, "");

  const summaryPrefix = status === "cancelled" ? "Cancelled: Pactly appointment" : "Pactly appointment";
  const summary = `${summaryPrefix} — ${shopName}`;

  const descriptionParts = [
    `Pactly booking ${input.bookingId}.`,
    describeEscrowPath(escrowPath),
    `Shop timezone: ${shopTz}.`,
  ];
  if (input.audience === "provider" && input.clientWalletAddress) {
    descriptionParts.push(`Client: ${shortWalletLabel(input.clientWalletAddress)}.`);
  }

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Pactly//Booking//EN",
    "CALSCALE:GREGORIAN",
    `METHOD:${method}`,
    "BEGIN:VEVENT",
    `UID:${escapeIcsText(input.bookingId)}@pactly`,
    `SEQUENCE:${sequence}`,
    `STATUS:${icsStatus}`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART:${formatIcsUtcTime(input.startsAt)}`,
    `DTEND:${formatIcsUtcTime(endsAt)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(descriptionParts.join(" "))}`,
  ];

  if (shouldIncludeLocation(input.sessionFormat, input.location)) {
    lines.push(`LOCATION:${escapeIcsText(input.location!.trim())}`);
  }

  lines.push(`URL:${baseUrl}/book/${encodeURIComponent(input.providerProfileId)}?slot=${input.startsAt}`);

  if (
    status !== "cancelled" &&
    typeof input.reminderMinutesBefore === "number" &&
    Number.isFinite(input.reminderMinutesBefore) &&
    input.reminderMinutesBefore > 0
  ) {
    const triggerMinutes = Math.floor(input.reminderMinutesBefore);
    lines.push(
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeIcsText(`Upcoming Pactly appointment — ${shopName}`)}`,
      `TRIGGER:-PT${triggerMinutes}M`,
      "END:VALARM",
    );
  }

  lines.push("END:VEVENT", "END:VCALENDAR");

  const content = `${lines.map((line) => foldIcsLine(line)).join("\r\n")}\r\n`;
  return {
    filename: `pactly-${input.bookingId}.ics`,
    contentType: `text/calendar; charset=utf-8; method=${method}`,
    method,
    content,
  };
}
