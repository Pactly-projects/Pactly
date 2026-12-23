import test from "node:test";
import assert from "node:assert/strict";

import {
  buildBookingCalendarEntry,
  escapeIcsText,
  foldIcsLine,
  shortWalletLabel,
} from "../src/services/calendar.js";

function unfoldIcs(ics: string): string[] {
  return ics
    .replace(/\r\n[ \t]/g, "")
    .split("\r\n")
    .filter((line) => line.length > 0);
}

test("buildBookingCalendarEntry emits valid RFC 5545 CRLF output with UTC times and SEQUENCE", () => {
  const startsAt = Date.UTC(2026, 6, 15, 11, 30, 0) / 1000;
  const entry = buildBookingCalendarEntry({
    bookingId: "01960000000000000000000000000001",
    providerProfileId: "prof-istanbul-1",
    shopName: "Zeynep Kaya Studio",
    startsAt,
    durationMinutes: 60,
    sequence: 0,
    status: "confirmed",
    updatedAt: startsAt - 3600,
    sessionFormat: "in-person",
    location: "Moda Cad. No:42, Kadıköy, İstanbul",
    shopTimezone: "Europe/Istanbul",
    escrowPath: "trustless-work",
    appBaseUrl: "https://pactly.example",
    audience: "client",
    reminderMinutesBefore: 1440,
  });

  assert.equal(entry.filename, "pactly-01960000000000000000000000000001.ics");
  assert.equal(entry.method, "REQUEST");
  assert.match(entry.contentType, /text\/calendar/);
  // Strictly CRLF everywhere — no bare LF.
  assert.equal(entry.content.replace(/\r\n/g, "").includes("\n"), false);
  assert.ok(entry.content.endsWith("\r\n"));

  // Every folded physical line must be <= 75 UTF-8 octets.
  for (const rawLine of entry.content.split("\r\n")) {
    assert.ok(
      Buffer.byteLength(rawLine, "utf8") <= 75,
      `Line exceeds 75 octets (${Buffer.byteLength(rawLine, "utf8")}): ${rawLine}`,
    );
  }

  const lines = unfoldIcs(entry.content);
  assert.ok(lines.includes("BEGIN:VCALENDAR"));
  assert.ok(lines.includes("METHOD:REQUEST"));
  assert.ok(lines.includes("UID:01960000000000000000000000000001@pactly"));
  assert.ok(lines.includes("SEQUENCE:0"));
  assert.ok(lines.includes("STATUS:CONFIRMED"));
  assert.ok(lines.includes("DTSTART:20260715T113000Z"));
  assert.ok(lines.includes("DTEND:20260715T123000Z"));
  assert.ok(lines.some((l) => l.startsWith("LOCATION:Moda Cad. No:42\\, Kadıköy\\, İstanbul")));
  assert.ok(lines.some((l) => l.includes("Trustless Work") && l.includes("Europe/Istanbul")));
  assert.ok(lines.includes("BEGIN:VALARM"));
  assert.ok(lines.includes("TRIGGER:-PT1440M"));
});

test("buildBookingCalendarEntry increments SEQUENCE on reschedule and emits CANCELLED on cancel", () => {
  const originalStart = Date.UTC(2026, 6, 15, 11, 30, 0) / 1000;
  const movedStart = Date.UTC(2026, 6, 16, 14, 0, 0) / 1000;

  const rescheduled = buildBookingCalendarEntry({
    bookingId: "booking-seq-test",
    providerProfileId: "prof-1",
    shopName: "Clinic",
    startsAt: movedStart,
    durationMinutes: 45,
    sequence: 2,
    status: "confirmed",
    sessionFormat: "online",
    location: "Should be omitted for online",
    escrowPath: "pactly-contract",
    appBaseUrl: "https://pactly.example",
  });
  const resLines = unfoldIcs(rescheduled.content);
  assert.ok(resLines.includes("UID:booking-seq-test@pactly"));
  assert.ok(resLines.includes("SEQUENCE:2"));
  assert.ok(resLines.includes("STATUS:CONFIRMED"));
  assert.ok(resLines.includes("DTSTART:20260716T140000Z"));
  assert.ok(resLines.includes("DTEND:20260716T144500Z"));
  assert.equal(resLines.some((l) => l.startsWith("LOCATION:")), false);
  assert.ok(resLines.some((l) => l.includes("Pactly escrow contract")));

  const cancelled = buildBookingCalendarEntry({
    bookingId: "booking-seq-test",
    providerProfileId: "prof-1",
    shopName: "Clinic",
    startsAt: originalStart,
    durationMinutes: 45,
    sequence: 3,
    status: "cancelled",
    appBaseUrl: "https://pactly.example",
    reminderMinutesBefore: 60,
  });
  const cancelLines = unfoldIcs(cancelled.content);
  assert.equal(cancelled.method, "CANCEL");
  assert.ok(cancelLines.includes("METHOD:CANCEL"));
  assert.ok(cancelLines.includes("UID:booking-seq-test@pactly"));
  assert.ok(cancelLines.includes("SEQUENCE:3"));
  assert.ok(cancelLines.includes("STATUS:CANCELLED"));
  assert.equal(cancelLines.includes("BEGIN:VALARM"), false);
});

test("foldIcsLine folds multi-byte UTF-8 Turkish text strictly on character boundaries", () => {
  const longTurkishLine = `SUMMARY:${escapeIcsText("Şişli & Kadıköy Özel Danışmanlık, Öğrenci Görüşmesi — İstanbul Merkez Şubesi")}`;
  const folded = foldIcsLine(longTurkishLine, 75);
  const parts = folded.split("\r\n");
  assert.ok(parts.length >= 2);
  for (const part of parts) {
    assert.ok(Buffer.byteLength(part, "utf8") <= 75);
    // Re-encoding UTF-8 must not contain U+FFFD replacement characters.
    assert.equal(part.includes("\uFFFD"), false);
  }
  const unfolded = folded.replace(/\r\n /g, "");
  assert.equal(unfolded, longTurkishLine);
});

test("provider calendar copy only includes short masked client wallet label, never full address", () => {
  const fullWallet = `G${"A".repeat(51)}WXYZ`;
  const entry = buildBookingCalendarEntry({
    bookingId: "booking-mask-test",
    providerProfileId: "prof-1",
    shopName: "Clinic",
    startsAt: Date.UTC(2026, 6, 20, 9, 0, 0) / 1000,
    durationMinutes: 30,
    appBaseUrl: "https://pactly.example",
    audience: "provider",
    clientWalletAddress: fullWallet,
  });
  assert.equal(entry.content.includes(fullWallet), false);
  assert.ok(unfoldIcs(entry.content).some((l) => l.includes(shortWalletLabel(fullWallet))));
});
