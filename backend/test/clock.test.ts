/**
 * Unit, compile-time, behavioral and source-level tests for the injected
 * {@link Clock} (`src/clock.ts`) and persisted timestamp column registry
 * (`src/db/schema.ts`, `docs/TIMESTAMP_UNITS.md`).
 */
import "./testConfigEnv.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { getTableColumns, getTableName, isTable } from "drizzle-orm";

import { createApp } from "../src/app.js";
import {
  asEpochMs,
  asEpochSeconds,
  createFakeClock,
  elapsedMs,
  isAfter,
  isAtOrAfter,
  isAtOrBefore,
  isBefore,
  isExpired,
  isPastDeadline,
  isStillValid,
  msToSeconds,
  secondsToMs,
  systemClock,
  toUtcDate,
  toUtcDayString,
  type EpochMs,
  type EpochSeconds,
} from "../src/clock.js";
import { replaceFutureSlots } from "../src/db/availabilitySlots.js";
import { getJob } from "../src/db/jobs.js";
import * as schema from "../src/db/schema.js";
import { runRunnerTicksOnce } from "../src/runner.js";
import { holdSlot } from "../src/services/booking.js";
import { getTryRate, resetRateCacheForTests } from "../src/services/rate.js";
import { closeDatabase, openTestDatabase, seedProviderProfile, sessionJwt } from "./helpers.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const BACKEND_SRC = resolve(HERE, "../src");
const TIMESTAMP_DOC_PATH = resolve(HERE, "../../docs/TIMESTAMP_UNITS.md");

function walkTsFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      files.push(...walkTsFiles(fullPath));
    } else if (entry.endsWith(".ts")) {
      files.push(fullPath);
    }
  }
  return files;
}

test("systemClock returns coherent EpochMs and EpochSeconds", () => {
  const beforeMs = systemClock.nowMs();
  const seconds = systemClock.nowSeconds();
  const afterMs = systemClock.nowMs();

  assert.ok(Number.isInteger(beforeMs) && beforeMs > 0);
  assert.ok(Number.isInteger(seconds) && seconds > 0);
  assert.ok(seconds >= Math.floor(beforeMs / 1000));
  assert.ok(seconds <= Math.floor(afterMs / 1000));
});

test("FakeClock advances deterministically and formats UTC dates/days", () => {
  const clock = createFakeClock(Date.UTC(2026, 5, 15, 10, 0, 0, 500));
  assert.equal(clock.nowMs(), Date.UTC(2026, 5, 15, 10, 0, 0, 500));
  assert.equal(clock.nowSeconds(), Math.floor(Date.UTC(2026, 5, 15, 10, 0, 0) / 1000));
  assert.equal(toUtcDayString(clock), "2026-06-15");
  assert.equal(toUtcDate(clock).toISOString(), "2026-06-15T10:00:00.500Z");

  clock.advanceMs(500);
  assert.equal(clock.nowSeconds(), Math.floor(Date.UTC(2026, 5, 15, 10, 0, 1) / 1000));

  clock.advanceSeconds(59);
  assert.equal(clock.nowDate().toISOString(), "2026-06-15T10:01:00.000Z");

  assert.throws(() => clock.advanceMs(-1), RangeError);
  assert.throws(() => clock.advanceSeconds(-1), RangeError);
  assert.throws(() => clock.advanceMs(Number.NaN), RangeError);
  assert.throws(() => clock.setMs(-1), RangeError);
});

test("FakeClock supports moving backwards explicitly and elapsedMs clamps at zero", () => {
  const clock = createFakeClock(1_700_000_010_000);
  const start = clock.nowMs();
  assert.equal(clock.nowSeconds(), 1_700_000_010);

  // Move backwards explicitly via setMs / setSeconds / set.
  clock.setMs(1_700_000_005_000);
  assert.equal(clock.nowMs(), 1_700_000_005_000);
  assert.equal(clock.nowSeconds(), 1_700_000_005);
  assert.equal(elapsedMs(start, clock.nowMs()), 0, "elapsedMs never returns negative durations");

  clock.setSeconds(1_700_000_000);
  assert.equal(clock.nowMs(), 1_700_000_000_000);

  clock.set(new Date("2025-01-01T00:00:00.000Z"));
  assert.equal(toUtcDayString(clock), "2025-01-01");
});

test("backward-moving clock invalidates rate cache and keeps runner job duration non-negative", async () => {
  resetRateCacheForTests();
  const clock = createFakeClock(1_700_000_100_000);
  let priceCalls = 0;
  const fakeFetch = async (url: string) => {
    if (url.endsWith("/.well-known/stellar.toml")) {
      return {
        ok: true,
        status: 200,
        text: async () =>
          'WEB_AUTH_ENDPOINT="https://anchor.test/auth"\n' +
          'SIGNING_KEY="GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5"\n' +
          'ANCHOR_QUOTE_SERVER="https://anchor.test/sep38"\n' +
          '[[CURRENCIES]]\ncode="USDC"\nissuer="GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5"\ndisplay_decimals=2\n',
        json: async () => ({}),
      };
    }
    if (url.endsWith("/sep38/info")) {
      return {
        ok: true,
        status: 200,
        text: async () => "",
        json: async () => ({
          assets: [
            { asset: "stellar:USDC:GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5" },
            { asset: "iso4217:TRY" },
          ],
        }),
      };
    }
    priceCalls += 1;
    return {
      ok: true,
      status: 200,
      text: async () => "",
      json: async () => ({ buy_amount: `${40 + priceCalls}.00` }),
    };
  };

  const first = await getTryRate({ fetchImpl: fakeFetch, clock });
  assert.equal(first.value.rate, "41.00");
  assert.equal(priceCalls, 1);

  // Still inside TTL -> served from cache.
  clock.advanceSeconds(10);
  const cached = await getTryRate({ fetchImpl: fakeFetch, clock });
  assert.equal(cached.value.rate, "41.00");
  assert.equal(priceCalls, 1);

  // Clock jumps backwards before fetchedAtMs -> must not treat future entry as permanently fresh.
  clock.setMs(1_700_000_050_000);
  const refreshed = await getTryRate({ fetchImpl: fakeFetch, clock });
  assert.equal(refreshed.value.rate, "42.00");
  assert.equal(priceCalls, 2);
  resetRateCacheForTests();

  // Runner job duration stays >= 0 if clock moves backwards during execution.
  const result = openTestDatabase();
  try {
    const jobClock = createFakeClock(1_700_000_100_000);
    await runRunnerTicksOnce(result.db, {
      clock: jobClock,
      jobs: [
        {
          name: "backward-clock-job",
          intervalMs: 10_000,
          timeoutMs: 5_000,
          jitterMs: 0,
          maxBackoffMs: 60_000,
          run() {
            jobClock.setMs(1_700_000_090_000);
          },
        },
      ],
    });
    const row = getJob(result.db, "backward-clock-job");
    assert.ok(row);
    assert.equal(row.lastDurationMs, 0);
  } finally {
    closeDatabase(result);
  }
});

test("expiry boundary rule: a value equal to now is expired for both seconds and ms", () => {
  const sec = asEpochSeconds(1_700_000_000);
  assert.equal(isExpired(sec, asEpochSeconds(1_699_999_999)), false);
  assert.equal(isStillValid(sec, asEpochSeconds(1_699_999_999)), true);
  assert.equal(isExpired(sec, asEpochSeconds(1_700_000_000)), true);
  assert.equal(isStillValid(sec, asEpochSeconds(1_700_000_000)), false);
  assert.equal(isExpired(sec, asEpochSeconds(1_700_000_001)), true);
  assert.equal(isPastDeadline(sec, asEpochSeconds(1_700_000_000)), false);
  assert.equal(isPastDeadline(sec, asEpochSeconds(1_700_000_001)), true);

  const ms = asEpochMs(1_700_000_000_000);
  assert.equal(isExpired(ms, asEpochMs(1_699_999_999_999)), false);
  assert.equal(isStillValid(ms, asEpochMs(1_699_999_999_999)), true);
  assert.equal(isExpired(ms, asEpochMs(1_700_000_000_000)), true);
  assert.equal(isStillValid(ms, asEpochMs(1_700_000_000_000)), false);
  assert.equal(isExpired(ms, asEpochMs(1_700_000_000_001)), true);

  assert.equal(isBefore(asEpochSeconds(10), asEpochSeconds(11)), true);
  assert.equal(isAtOrBefore(asEpochSeconds(10), asEpochSeconds(10)), true);
  assert.equal(isAfter(asEpochMs(11), asEpochMs(10)), true);
  assert.equal(isAtOrAfter(asEpochMs(10), asEpochMs(10)), true);
});

test("branded EpochSeconds and EpochMs prevent silently mixing units at compile time", () => {
  const clock = createFakeClock(1_700_000_000_500);
  const sec: EpochSeconds = clock.nowSeconds();
  const ms: EpochMs = clock.nowMs();

  assert.equal(msToSeconds(ms), sec);
  assert.equal(secondsToMs(sec), 1_700_000_000_000);

  // Compile-time checks verified by `npm run -w backend typecheck`:
  // @ts-expect-error -- EpochSeconds and EpochMs have no overlap in equality comparisons
  const eqMismatch = sec === ms;
  void eqMismatch;

  // @ts-expect-error -- cannot assign EpochMs where EpochSeconds is required
  const wrongSec: EpochSeconds = ms;
  void wrongSec;

  // @ts-expect-error -- cannot assign EpochSeconds where EpochMs is required
  const wrongMs: EpochMs = sec;
  void wrongMs;

  // @ts-expect-error -- cannot pass mixed units to isExpired
  isExpired(sec, ms);

  // @ts-expect-error -- cannot pass mixed units to isStillValid
  isStillValid(ms, sec);

  // @ts-expect-error -- cannot pass mixed units to isBefore
  isBefore(sec, ms);

  // @ts-expect-error -- cannot pass mixed units to isAtOrBefore
  isAtOrBefore(ms, sec);
});

test("serverless per-request app composition respects each request's injected clock", async () => {
  const result = openTestDatabase();
  try {
    const clock = createFakeClock(1_700_000_000_000);
    const providerProfileId = await seedProviderProfile(result, { isApproved: true });
    const slotStartsAt = clock.nowSeconds() + 3600;
    await replaceFutureSlots(result.db, providerProfileId, [slotStartsAt], clock.nowSeconds(), null, clock);

    const clientWallet = "GSERVERLESSCLIENT000000000000000000000000000000000000000";
    const hold = await holdSlot(
      result.db,
      { providerProfileId, clientWalletAddress: clientWallet, slotStartsAt },
      { clock, resolveUsdcAsset: async () => ({ contractId: "CUSDCFAKE00000000000000000000000000000000000000000" }) },
    );

    // Request 1 builds a fresh app (mirroring `api/index.ts`) at t = 0: JWT valid, hold live.
    const token = await sessionJwt(clientWallet, { clock });
    const appReq1 = createApp(result.db, { clock });
    const res1 = await appReq1.request(`/bookings/${hold.bookingId}`, {
      headers: { authorization: `Bearer ${token}` },
    });
    assert.equal(res1.status, 200);
    const body1 = (await res1.json()) as { serverTime: number };
    assert.equal(body1.serverTime, 1_700_000_000);

    // Request 2 builds a fresh app after advancing clock past JWT TTL (300s).
    clock.advanceSeconds(301);
    const appReq2 = createApp(result.db, { clock });
    const res2 = await appReq2.request(`/bookings/${hold.bookingId}`, {
      headers: { authorization: `Bearer ${token}` },
    });
    assert.equal(res2.status, 401);
    assert.equal(((await res2.json()) as { code: string }).code, "session_expired");

    // Request 3 builds a fresh app after advancing clock past hold expiry (> 600s) with a fresh JWT.
    clock.advanceSeconds(300);
    const renewedToken = await sessionJwt(clientWallet, { clock });
    const appReq3 = createApp(result.db, { clock });
    const res3 = await appReq3.request(`/bookings/${hold.bookingId}/lock`, {
      method: "POST",
      headers: { authorization: `Bearer ${renewedToken}`, "content-type": "application/json" },
    });
    assert.equal(res3.status, 409);
    assert.equal(((await res3.json()) as { code: string }).code, "HOLD_EXPIRED");
  } finally {
    closeDatabase(result);
  }
});

test("source-level guard: no direct Date.now or new Date() calls exist under backend/src outside clock.ts", () => {
  const offenders: string[] = [];
  const forbidden = /\bDate\.now\b|\bnew\s+Date\s*\(\s*\)/;

  for (const filePath of walkTsFiles(BACKEND_SRC)) {
    const rel = relative(BACKEND_SRC, filePath).replace(/\\/g, "/");
    if (rel === "clock.ts") continue;

    const lines = readFileSync(filePath, "utf8").split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      if (forbidden.test(lines[i]!)) {
        offenders.push(`backend/src/${rel}:${i + 1}: ${lines[i]!.trim()}`);
      }
    }
  }

  assert.deepEqual(
    offenders,
    [],
    `Direct system-clock reads must live only in backend/src/clock.ts:\n${offenders.join("\n")}`,
  );
});

test("every persisted timestamp column in schema.ts is registered with an explicit unit and documented", () => {
  const registered = new Map<string, schema.TimestampUnit>();
  for (const entry of schema.PERSISTED_TIMESTAMP_COLUMNS) {
    const key = `${entry.table}.${entry.column}`;
    assert.equal(registered.has(key), false, `duplicate timestamp registry entry: ${key}`);
    assert.ok(entry.unit === "seconds" || entry.unit === "ms", `invalid unit for ${key}`);
    registered.set(key, entry.unit);
  }

  const timestampColumnPattern = /(_at|_at_ms|_deadline|_until|_date)$/;
  /** Integer columns matching the suffix pattern that are ledger sequence
   * numbers rather than wall-clock timestamps. */
  const nonTimestampColumns = new Set(["bookings.escrow_live_until"]);
  const discovered = new Set<string>();

  for (const exported of Object.values(schema)) {
    if (!isTable(exported)) continue;
    const tableName = getTableName(exported);
    const columns = getTableColumns(exported);
    for (const column of Object.values(columns)) {
      const key = `${tableName}.${column.name}`;
      if (column.dataType === "number" && timestampColumnPattern.test(column.name) && !nonTimestampColumns.has(key)) {
        discovered.add(key);
      }
    }
  }

  const undocumented = [...discovered].filter((key) => !registered.has(key)).sort();
  const stale = [...registered.keys()].filter((key) => !discovered.has(key)).sort();

  assert.deepEqual(
    undocumented,
    [],
    `Every timestamp column in backend/src/db/schema.ts must declare its unit in PERSISTED_TIMESTAMP_COLUMNS: ${undocumented.join(", ")}`,
  );
  assert.deepEqual(
    stale,
    [],
    `PERSISTED_TIMESTAMP_COLUMNS lists columns not found in schema.ts: ${stale.join(", ")}`,
  );

  // Also ensure the markdown inventory table in docs/TIMESTAMP_UNITS.md documents every column.
  const doc = readFileSync(TIMESTAMP_DOC_PATH, "utf8");
  for (const entry of schema.PERSISTED_TIMESTAMP_COLUMNS) {
    const unitLabel = entry.unit === "seconds" ? "epoch seconds" : "epoch ms";
    const rowPattern = new RegExp(`\\|\\s*\`${entry.table}\`\\s*\\|\\s*\`${entry.column}\`\\s*\\|[^\\n]*\\*\\*${unitLabel}\\*\\*`);
    assert.match(
      doc,
      rowPattern,
      `docs/TIMESTAMP_UNITS.md is missing or disagrees on unit for ${entry.table}.${entry.column} (${unitLabel})`,
    );
  }
});
