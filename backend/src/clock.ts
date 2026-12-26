/**
 * Single source of wall-clock time for the backend.
 *
 * This is the **only** module under `backend/src/` allowed to call `Date.now()`
 * or `new Date()` with no arguments (enforced by `test/clock.test.ts`).
 * Composition roots (`boot.ts`, `app.ts`, `runner.ts`, `api/index.ts`,
 * `seed/demo.ts`, `seed/reset.ts`) default to {@link systemClock} and pass it
 * down through each service, worker, and scheduler dependency object.
 *
 * Units:
 * - {@link EpochSeconds} and {@link EpochMs} are distinct branded number types
 *   so mixing seconds and milliseconds in comparisons (`===`, {@link isExpired},
 *   {@link isAtOrBefore}, etc.) or typed parameters fails at compile time.
 *
 * Expiry boundary rule:
 * - Standard expiries (`webauthn_challenges.expires_at`, `anchor_jwts.expires_at`,
 *   `idempotency_responses.expires_at`, SEP-38 quote expiry, rate-limit window
 *   reset, job leases, wallet signer expiry, and `rescheduleLockedBooking`'s
 *   `cancelDeadline`) are **expired** when `now >= expiresAt` (`expiresAt <= now`),
 *   and **valid** only while `now < expiresAt` (`expiresAt > now`). See
 *   {@link isExpired} and {@link isStillValid}.
 * - Inclusive deadlines (`bookings.hold_expires_at` in `requireHoldNotExpired` /
 *   `insertBookingHoldIfSlotFree`, and `bookings.cancel_deadline` in
 *   `suggestedOutcome` for `client-cancel`) remain valid at `now === deadline`
 *   and expire strictly after (`now > deadline`). See {@link isPastDeadline}.
 */

declare const epochSecondsBrand: unique symbol;
declare const epochMsBrand: unique symbol;

/** UTC epoch seconds (integer). Distinct at the type level from {@link EpochMs}. */
export type EpochSeconds = number & { readonly [epochSecondsBrand]: typeof epochSecondsBrand };

/** UTC epoch milliseconds (integer). Distinct at the type level from {@link EpochSeconds}. */
export type EpochMs = number & { readonly [epochMsBrand]: typeof epochMsBrand };

/** Minimal injectable wall clock shared by services, workers and the runner. */
export interface Clock {
  /** Current UTC epoch seconds (integer, floored from {@link nowMs}). */
  nowSeconds(): EpochSeconds;
  /** Current UTC epoch milliseconds (integer). */
  nowMs(): EpochMs;
}

/** Controllable clock for tests. */
export interface FakeClock extends Clock {
  /** Moves the clock forward by `deltaMs` milliseconds. Throws `RangeError` if
   * negative or non-finite; use {@link setMs} to move backwards explicitly. */
  advanceMs(deltaMs: number): EpochMs;
  /** Moves the clock forward by `deltaSeconds` seconds. Throws `RangeError` if
   * negative or non-finite; use {@link setSeconds} to move backwards explicitly. */
  advanceSeconds(deltaSeconds: number): EpochSeconds;
  /** Jumps the clock to an exact epoch-millisecond instant (forward or backward). */
  setMs(ms: number): EpochMs;
  /** Jumps the clock to an exact epoch-second instant (forward or backward). */
  setSeconds(seconds: number): EpochSeconds;
  /** Jumps the clock to a `Date` or epoch-millisecond instant (forward or backward). */
  set(time: number | Date): EpochMs;
  /** Current instant as a `Date` built from {@link nowMs}. */
  nowDate(): Date;
}

function assertValidTimestamp(value: number, label: string): number {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${label} must be a non-negative finite number (got ${String(value)}).`);
  }
  return Math.floor(value);
}

function assertNonNegativeDelta(delta: number, label: string): number {
  if (!Number.isFinite(delta) || delta < 0) {
    throw new RangeError(
      `${label} must be a non-negative finite number (got ${String(delta)}); use setMs()/setSeconds() to move a fake clock backwards.`,
    );
  }
  return delta;
}

/** Brands a finite epoch-second number as {@link EpochSeconds}. */
export function asEpochSeconds(value: number): EpochSeconds {
  if (!Number.isFinite(value)) {
    throw new RangeError(`EpochSeconds must be finite (got ${String(value)}).`);
  }
  return Math.floor(value) as EpochSeconds;
}

/** Brands a finite epoch-millisecond number as {@link EpochMs}. */
export function asEpochMs(value: number): EpochMs {
  if (!Number.isFinite(value)) {
    throw new RangeError(`EpochMs must be finite (got ${String(value)}).`);
  }
  return Math.floor(value) as EpochMs;
}

/** Converts {@link EpochMs} to {@link EpochSeconds} by flooring. */
export function msToSeconds(ms: EpochMs): EpochSeconds {
  return Math.floor(ms / 1000) as EpochSeconds;
}

/** Converts {@link EpochSeconds} to {@link EpochMs}. */
export function secondsToMs(seconds: EpochSeconds): EpochMs {
  return (seconds * 1000) as EpochMs;
}

/** Builds a `Date` from `clock.nowMs()` without reading the system clock. */
export function toUtcDate(clock: Clock): Date {
  return new Date(clock.nowMs());
}

/** UTC calendar day (`YYYY-MM-DD`) for `clock.nowMs()`. */
export function toUtcDayString(clock: Clock): string {
  return new Date(clock.nowMs()).toISOString().slice(0, 10);
}

/**
 * Standard expiry check: returns `true` when `now >= expiresAt` (equal to
 * `now` is expired). Both operands must share the exact same unit
 * ({@link EpochSeconds} or {@link EpochMs}); mixing units fails to compile.
 */
export function isExpired<T extends EpochSeconds | EpochMs>(expiresAt: T, now: T): boolean {
  return now >= expiresAt;
}

/** Inverse of {@link isExpired}: returns `true` only while `now < expiresAt`. */
export function isStillValid<T extends EpochSeconds | EpochMs>(expiresAt: T, now: T): boolean {
  return now < expiresAt;
}

/** Inclusive-deadline check: returns `true` only strictly after `deadline`
 * (`now > deadline`; equal to `now` is still valid). Both operands must share
 * the same unit ({@link EpochSeconds} or {@link EpochMs}). */
export function isPastDeadline<T extends EpochSeconds | EpochMs>(deadline: T, now: T): boolean {
  return now > deadline;
}

/** Unit-safe `a < b`: mixing {@link EpochSeconds} and {@link EpochMs} fails to compile. */
export function isBefore<T extends EpochSeconds | EpochMs>(a: T, b: T): boolean {
  return a < b;
}

/** Unit-safe `a <= b`: mixing {@link EpochSeconds} and {@link EpochMs} fails to compile. */
export function isAtOrBefore<T extends EpochSeconds | EpochMs>(a: T, b: T): boolean {
  return a <= b;
}

/** Unit-safe `a > b`: mixing {@link EpochSeconds} and {@link EpochMs} fails to compile. */
export function isAfter<T extends EpochSeconds | EpochMs>(a: T, b: T): boolean {
  return a > b;
}

/** Unit-safe `a >= b`: mixing {@link EpochSeconds} and {@link EpochMs} fails to compile. */
export function isAtOrAfter<T extends EpochSeconds | EpochMs>(a: T, b: T): boolean {
  return a >= b;
}

/** Non-negative elapsed milliseconds between `startedAt` and `finishedAt`,
 * clamped to `0` if the clock moved backwards (NTP adjustment or fake clock). */
export function elapsedMs(startedAt: EpochMs, finishedAt: EpochMs): number {
  return Math.max(0, finishedAt - startedAt);
}

/** Production clock backed by the system wall clock. Default to this only at
 * composition roots (`boot.ts`, `app.ts`, `runner.ts`, `api/index.ts`, CLI
 * entry points). */
export const systemClock: Clock = {
  nowMs(): EpochMs {
    return Date.now() as EpochMs;
  },
  nowSeconds(): EpochSeconds {
    return Math.floor(Date.now() / 1000) as EpochSeconds;
  },
};

/** Default starting instant for {@link createFakeClock}: 2023-11-14T22:13:20.000Z. */
export const DEFAULT_FAKE_CLOCK_MS = 1_700_000_000_000;

/** Creates a deterministic, controllable {@link FakeClock} for tests. */
export function createFakeClock(initial: number | Date = DEFAULT_FAKE_CLOCK_MS): FakeClock {
  let currentMs = assertValidTimestamp(initial instanceof Date ? initial.getTime() : initial, "initial time");

  return {
    nowMs(): EpochMs {
      return currentMs as EpochMs;
    },
    nowSeconds(): EpochSeconds {
      return Math.floor(currentMs / 1000) as EpochSeconds;
    },
    advanceMs(deltaMs: number): EpochMs {
      const valid = assertNonNegativeDelta(deltaMs, "advanceMs");
      currentMs = Math.floor(currentMs + valid);
      return currentMs as EpochMs;
    },
    advanceSeconds(deltaSeconds: number): EpochSeconds {
      const valid = assertNonNegativeDelta(deltaSeconds, "advanceSeconds");
      currentMs = Math.floor(currentMs + valid * 1000);
      return Math.floor(currentMs / 1000) as EpochSeconds;
    },
    setMs(ms: number): EpochMs {
      currentMs = assertValidTimestamp(ms, "setMs");
      return currentMs as EpochMs;
    },
    setSeconds(seconds: number): EpochSeconds {
      currentMs = assertValidTimestamp(seconds * 1000, "setSeconds");
      return Math.floor(currentMs / 1000) as EpochSeconds;
    },
    set(time: number | Date): EpochMs {
      const ms = time instanceof Date ? time.getTime() : time;
      currentMs = assertValidTimestamp(ms, "set");
      return currentMs as EpochMs;
    },
    nowDate(): Date {
      return new Date(currentMs);
    },
  };
}

/** Adapts a legacy epoch-millisecond callback (`() => number`) into a {@link Clock}. */
export function clockFromMsFn(now: () => number): Clock {
  return {
    nowMs(): EpochMs {
      return asEpochMs(now());
    },
    nowSeconds(): EpochSeconds {
      return Math.floor(now() / 1000) as EpochSeconds;
    },
  };
}

/** Adapts a legacy epoch-second callback (`() => number`) into a {@link Clock}. */
export function clockFromSecondsFn(now: () => number): Clock {
  return {
    nowMs(): EpochMs {
      return (Math.floor(now()) * 1000) as EpochMs;
    },
    nowSeconds(): EpochSeconds {
      return asEpochSeconds(now());
    },
  };
}

/** Adapts a fixed epoch-second number into a {@link Clock}. */
export function clockFromSeconds(seconds: number): Clock {
  const s = asEpochSeconds(seconds);
  const ms = secondsToMs(s);
  return {
    nowMs: () => ms,
    nowSeconds: () => s,
  };
}

/** Adapts a legacy `Date` callback (`() => Date`) into a {@link Clock}. */
export function clockFromDateFn(now: () => Date): Clock {
  return {
    nowMs(): EpochMs {
      return asEpochMs(now().getTime());
    },
    nowSeconds(): EpochSeconds {
      return Math.floor(now().getTime() / 1000) as EpochSeconds;
    },
  };
}

/** Adapts a fixed `Date` into a {@link Clock}. */
export function clockFromDate(date: Date): Clock {
  const ms = asEpochMs(date.getTime());
  const s = msToSeconds(ms);
  return {
    nowMs: () => ms,
    nowSeconds: () => s,
  };
}
