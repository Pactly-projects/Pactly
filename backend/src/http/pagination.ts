/**
 * Issue #332: shared cursor-based pagination primitives for every list endpoint.
 *
 * Every list route accepts `limit` (default {@link DEFAULT_PAGE_LIMIT}, capped
 * at {@link MAX_PAGE_LIMIT}) and an opaque `cursor`, and returns
 * `{ items, nextCursor }`.
 *
 * Cursors encode a version tag, a scope fingerprint binding the cursor to its
 * exact endpoint and owner (so a cursor from another endpoint or another user
 * is rejected as a foreign cursor with 400 `INVALID_CURSOR`), and the sort
 * key(s) plus row id so ordering stays stable across ties, inserts, and
 * deletes.
 */
import { createHash } from "node:crypto";

export const DEFAULT_PAGE_LIMIT = 50;
export const MAX_PAGE_LIMIT = 100;

export type PaginationErrorCode = "INVALID_CURSOR" | "INVALID_LIMIT";

/** Translated by `app.ts` into a 400 `{ code, message }` envelope. */
export class InvalidPaginationError extends Error {
  constructor(
    public readonly code: PaginationErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "InvalidPaginationError";
  }
}

export interface PaginationParams {
  limit: number;
  cursor?: string;
}

export interface PaginatedResult<T> {
  items: T[];
  nextCursor: string | null;
}

/** Parses `?limit=` and `?cursor=` query parameters.
 * - Missing/empty `limit` defaults to {@link DEFAULT_PAGE_LIMIT}.
 * - Non-integer or `< 1` `limit` throws `InvalidPaginationError("INVALID_LIMIT", ...)`.
 * - Values above {@link MAX_PAGE_LIMIT} are bounded to {@link MAX_PAGE_LIMIT}.
 */
export function parsePaginationParams(
  rawLimit: string | undefined,
  rawCursor: string | undefined,
): PaginationParams {
  let limit = DEFAULT_PAGE_LIMIT;
  if (rawLimit !== undefined && rawLimit.trim() !== "") {
    const trimmed = rawLimit.trim();
    if (!/^\d+$/.test(trimmed)) {
      throw new InvalidPaginationError("INVALID_LIMIT", "limit must be a positive integer.");
    }
    const parsed = Number(trimmed);
    if (!Number.isSafeInteger(parsed) || parsed < 1) {
      throw new InvalidPaginationError("INVALID_LIMIT", "limit must be at least 1.");
    }
    limit = Math.min(parsed, MAX_PAGE_LIMIT);
  }

  const cursor = rawCursor !== undefined && rawCursor !== "" ? rawCursor : undefined;
  return { limit, cursor };
}

function scopeFingerprint(scope: string): string {
  return createHash("sha256").update(scope).digest("base64url").slice(0, 16);
}

interface CursorEnvelope<K> {
  v: 1;
  s: string;
  k: K;
}

/** Encodes a sort-key payload into an opaque base64url cursor bound to `scope`. */
export function encodeCursor<K>(scope: string, key: K): string {
  const envelope: CursorEnvelope<K> = { v: 1, s: scopeFingerprint(scope), k: key };
  return Buffer.from(JSON.stringify(envelope), "utf8").toString("base64url");
}

/** Decodes and validates an opaque cursor against `scope` and `validateKey`.
 * Any malformed string, unknown version, foreign scope, or invalid key shape
 * throws `InvalidPaginationError("INVALID_CURSOR", ...)`. */
export function decodeCursor<K>(
  rawCursor: string,
  scope: string,
  validateKey: (raw: unknown) => raw is K,
): K {
  if (typeof rawCursor !== "string" || rawCursor.length === 0 || rawCursor.length > 2048) {
    throw new InvalidPaginationError("INVALID_CURSOR", "Invalid pagination cursor.");
  }
  if (!/^[A-Za-z0-9_-]+$/.test(rawCursor)) {
    throw new InvalidPaginationError("INVALID_CURSOR", "Invalid pagination cursor.");
  }
  let parsed: unknown;
  try {
    const json = Buffer.from(rawCursor, "base64url").toString("utf8");
    parsed = JSON.parse(json);
  } catch {
    throw new InvalidPaginationError("INVALID_CURSOR", "Invalid pagination cursor.");
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new InvalidPaginationError("INVALID_CURSOR", "Invalid pagination cursor.");
  }
  const envelope = parsed as Record<string, unknown>;
  if (envelope.v !== 1 || typeof envelope.s !== "string") {
    throw new InvalidPaginationError("INVALID_CURSOR", "Invalid pagination cursor.");
  }
  if (envelope.s !== scopeFingerprint(scope)) {
    throw new InvalidPaginationError("INVALID_CURSOR", "Pagination cursor does not match this list.");
  }
  if (!validateKey(envelope.k)) {
    throw new InvalidPaginationError("INVALID_CURSOR", "Invalid pagination cursor.");
  }
  return envelope.k;
}

/** Standard `(timestamp, id)` cursor key validator for lists ordered by an
 * integer timestamp plus a non-empty string id tie-breaker. */
export interface TimestampIdCursorKey {
  ts: number;
  id: string;
}

export function isTimestampIdCursorKey(raw: unknown): raw is TimestampIdCursorKey {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return false;
  const obj = raw as Record<string, unknown>;
  return (
    typeof obj.ts === "number" &&
    Number.isSafeInteger(obj.ts) &&
    typeof obj.id === "string" &&
    obj.id.length > 0
  );
}

/** Booking list cursor key: preserves the 3-bucket appointment-date order
 * (`0` upcoming ASC, `1` past DESC, `2` undated NULL) with `id` tie-breaking
 * and `anchorNow` fixed from the first page so a clock tick between pages
 * cannot move a booking across buckets. */
export interface BookingAppointmentCursorKey {
  bucket: 0 | 1 | 2;
  slotStartsAt: number | null;
  id: string;
  anchorNow: number;
}

export function isBookingAppointmentCursorKey(raw: unknown): raw is BookingAppointmentCursorKey {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return false;
  const obj = raw as Record<string, unknown>;
  if (obj.bucket !== 0 && obj.bucket !== 1 && obj.bucket !== 2) return false;
  if (typeof obj.id !== "string" || obj.id.length === 0) return false;
  if (typeof obj.anchorNow !== "number" || !Number.isSafeInteger(obj.anchorNow)) return false;
  if (obj.bucket === 2) {
    return obj.slotStartsAt === null;
  }
  return typeof obj.slotStartsAt === "number" && Number.isSafeInteger(obj.slotStartsAt);
}

/** Open-dispute cursor key: ordered by `openedAt` DESC (with `null` last),
 * tie-broken by `id` (bookingId) ASC. */
export interface NullableTimestampIdCursorKey {
  ts: number | null;
  id: string;
}

export function isNullableTimestampIdCursorKey(raw: unknown): raw is NullableTimestampIdCursorKey {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return false;
  const obj = raw as Record<string, unknown>;
  const validTs = obj.ts === null || (typeof obj.ts === "number" && Number.isSafeInteger(obj.ts));
  return validTs && typeof obj.id === "string" && obj.id.length > 0;
}
