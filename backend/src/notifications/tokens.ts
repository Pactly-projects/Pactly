/**
 * Cryptographic tokens for email confirmation, one-click unsubscribe
 * (RFC 8058), language switching, and provider webhook verification.
 */
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

import { NOTIFICATION_KINDS, NOTIFICATION_LOCALES, type NotificationKind, type NotificationLocale } from "../db/schema.js";

const UNSUBSCRIBE_PURPOSE = "pactly:email-unsubscribe:v1";
const LOCALE_SWITCH_PURPOSE = "pactly:email-locale-switch:v1";

function deriveHmacKey(signingSecret: string, purpose: string): Buffer {
  return createHash("sha256").update(`${purpose}:${signingSecret}`).digest();
}

/** Generates a 256-bit single-use email confirmation token and its SHA-256 hash. */
export function generateConfirmationToken(): { rawToken: string; tokenHash: string } {
  const rawToken = randomBytes(32).toString("base64url");
  return { rawToken, tokenHash: hashConfirmationToken(rawToken) };
}

export function hashConfirmationToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}

function signJsonPayload(payload: object, signingSecret: string, purpose: string): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = createHmac("sha256", deriveHmacKey(signingSecret, purpose))
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyJsonPayload<T>(token: string, signingSecret: string, purpose: string): T | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = createHmac("sha256", deriveHmacKey(signingSecret, purpose))
    .update(encoded)
    .digest("base64url");

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (providedBuf.length !== expectedBuf.length || !timingSafeEqual(providedBuf, expectedBuf)) {
    return null;
  }

  try {
    return JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

export interface UnsubscribeTokenPayload {
  walletAddress: string;
  kind: NotificationKind;
  issuedAt: number;
}

export function createUnsubscribeToken(
  walletAddress: string,
  kind: NotificationKind,
  signingSecret: string,
  now: number = Math.floor(Date.now() / 1000),
): string {
  return signJsonPayload({ w: walletAddress, k: kind, iat: now }, signingSecret, UNSUBSCRIBE_PURPOSE);
}

export function verifyUnsubscribeToken(
  token: string,
  signingSecret: string,
): UnsubscribeTokenPayload | null {
  const decoded = verifyJsonPayload<{ w?: unknown; k?: unknown; iat?: unknown }>(
    token,
    signingSecret,
    UNSUBSCRIBE_PURPOSE,
  );
  if (
    !decoded ||
    typeof decoded.w !== "string" ||
    decoded.w.length === 0 ||
    typeof decoded.k !== "string" ||
    !(NOTIFICATION_KINDS as readonly string[]).includes(decoded.k) ||
    typeof decoded.iat !== "number"
  ) {
    return null;
  }
  return {
    walletAddress: decoded.w,
    kind: decoded.k as NotificationKind,
    issuedAt: decoded.iat,
  };
}

export interface LocaleSwitchTokenPayload {
  walletAddress: string;
  targetLocale: NotificationLocale;
  issuedAt: number;
}

export function createLocaleSwitchToken(
  walletAddress: string,
  targetLocale: NotificationLocale,
  signingSecret: string,
  now: number = Math.floor(Date.now() / 1000),
): string {
  return signJsonPayload(
    { w: walletAddress, l: targetLocale, iat: now },
    signingSecret,
    LOCALE_SWITCH_PURPOSE,
  );
}

export function verifyLocaleSwitchToken(
  token: string,
  signingSecret: string,
): LocaleSwitchTokenPayload | null {
  const decoded = verifyJsonPayload<{ w?: unknown; l?: unknown; iat?: unknown }>(
    token,
    signingSecret,
    LOCALE_SWITCH_PURPOSE,
  );
  if (
    !decoded ||
    typeof decoded.w !== "string" ||
    decoded.w.length === 0 ||
    typeof decoded.l !== "string" ||
    !(NOTIFICATION_LOCALES as readonly string[]).includes(decoded.l) ||
    typeof decoded.iat !== "number"
  ) {
    return null;
  }
  return {
    walletAddress: decoded.w,
    targetLocale: decoded.l as NotificationLocale,
    issuedAt: decoded.iat,
  };
}

/** Computes an HMAC-SHA256 hex signature for an email webhook raw body. */
export function signEmailWebhookBody(rawBody: string, secret: string): string {
  return createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
}

/** Verifies `X-Pactly-Email-Signature` (`sha256=<hex>` or raw `<hex>`) in constant time. */
export function verifyEmailWebhookSignature(
  rawBody: string,
  signatureHeader: string | undefined,
  secret: string,
): boolean {
  if (!secret || !signatureHeader) return false;
  const cleaned = signatureHeader.trim().replace(/^sha256=/i, "");
  if (!/^[a-f0-9]{64}$/i.test(cleaned)) return false;
  const expected = signEmailWebhookBody(rawBody, secret);
  const a = Buffer.from(cleaned.toLowerCase(), "utf8");
  const b = Buffer.from(expected, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}
