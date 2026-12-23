/**
 * RFC 5322 / MIME serializer for outbound Pactly email messages.
 *
 * Produces `multipart/alternative` (text/plain + text/html) when there are no
 * attachments, or `multipart/mixed` wrapping `multipart/alternative` plus
 * base64-encoded attachments (such as `text/calendar; method=REQUEST|CANCEL`
 * `.ics` files). Strips CR/LF from all header values to prevent header injection.
 */
import { randomBytes } from "node:crypto";

import type { EmailMessage } from "./types.js";

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

/** RFC 2047 UTF-8 Base64 encoding for headers containing non-ASCII characters (e.g. Turkish). */
export function encodeHeaderWord(value: string): string {
  const clean = sanitizeHeaderValue(value);
  if (/^[\x20-\x7e]*$/.test(clean)) {
    return clean;
  }
  const b64 = Buffer.from(clean, "utf8").toString("base64");
  return `=?UTF-8?B?${b64}?=`;
}

function wrapBase64(content: string): string {
  const b64 = Buffer.from(content, "utf8").toString("base64");
  const lines: string[] = [];
  for (let i = 0; i < b64.length; i += 76) {
    lines.push(b64.slice(i, i + 76));
  }
  return lines.join("\r\n");
}

function extractDomainFromAddress(from: string): string {
  const match = from.match(/@([a-zA-Z0-9.-]+)/);
  return match?.[1] ?? "pactly.example";
}

export function buildRawMimeMessage(
  message: EmailMessage,
  options: { now?: Date; messageId?: string } = {},
): string {
  const now = options.now ?? new Date();
  const domain = extractDomainFromAddress(message.from);
  const messageId =
    options.messageId ?? `<${Date.now()}.${randomBytes(8).toString("hex")}@${domain}>`;
  const altBoundary = `pactly_alt_${randomBytes(12).toString("hex")}`;
  const hasAttachments = message.attachments.length > 0;
  const mixedBoundary = `pactly_mix_${randomBytes(12).toString("hex")}`;

  const headerLines: string[] = [
    `From: ${sanitizeHeaderValue(message.from)}`,
    `To: ${sanitizeHeaderValue(message.to)}`,
    `Subject: ${encodeHeaderWord(message.subject)}`,
    `Date: ${now.toUTCString()}`,
    `Message-ID: ${sanitizeHeaderValue(messageId)}`,
    "MIME-Version: 1.0",
  ];

  for (const [name, value] of Object.entries(message.headers)) {
    const cleanName = sanitizeHeaderValue(name).replace(/[^a-zA-Z0-9-]/g, "");
    if (!cleanName) continue;
    headerLines.push(`${cleanName}: ${sanitizeHeaderValue(value)}`);
  }

  const alternativeBody = [
    `--${altBoundary}`,
    "Content-Type: text/plain; charset=utf-8",
    "Content-Transfer-Encoding: base64",
    "",
    wrapBase64(message.text),
    `--${altBoundary}`,
    "Content-Type: text/html; charset=utf-8",
    "Content-Transfer-Encoding: base64",
    "",
    wrapBase64(message.html),
    `--${altBoundary}--`,
  ].join("\r\n");

  if (!hasAttachments) {
    headerLines.push(`Content-Type: multipart/alternative; boundary="${altBoundary}"`);
    return `${headerLines.join("\r\n")}\r\n\r\n${alternativeBody}\r\n`;
  }

  headerLines.push(`Content-Type: multipart/mixed; boundary="${mixedBoundary}"`);
  const parts: string[] = [
    `--${mixedBoundary}`,
    `Content-Type: multipart/alternative; boundary="${altBoundary}"`,
    "",
    alternativeBody,
  ];

  for (const attachment of message.attachments) {
    const safeFilename = sanitizeHeaderValue(attachment.filename).replace(/"/g, "");
    parts.push(
      `--${mixedBoundary}`,
      `Content-Type: ${sanitizeHeaderValue(attachment.contentType)}; name="${safeFilename}"`,
      `Content-Disposition: attachment; filename="${safeFilename}"`,
      "Content-Transfer-Encoding: base64",
      "",
      wrapBase64(attachment.content),
    );
  }
  parts.push(`--${mixedBoundary}--`);

  return `${headerLines.join("\r\n")}\r\n\r\n${parts.join("\r\n")}\r\n`;
}
