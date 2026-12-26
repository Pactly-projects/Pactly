/**
 * Issue #334: source-level guards that keep test seams out of the
 * production composition path.
 *
 * - No production module imports from the `testing/` helper folder.
 * - No source file exports a module-level database.
 * - Importing `db/client.ts` never opens an in-memory database.
 * - `createBookingHold` stays in `src/testing/bookingHold.ts`, not in a
 *   route or service module.
 */
import "./testConfigEnv.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { productionAppDependencies, productionRunnerDependencies } from "../src/composition.js";
import { openTestDatabase } from "./helpers.js";

const SRC_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "src");

function listTypeScriptFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      out.push(...listTypeScriptFiles(full));
    } else if (entry.endsWith(".ts")) {
      out.push(full);
    }
  }
  return out;
}

/** A production module is anything under `src/` except the test-and-seed
 * helpers and the seed entry points that are allowed to use them. */
function isProductionModule(file: string): boolean {
  const path = relative(SRC_DIR, file).replaceAll("\\", "/");
  return !path.startsWith("testing/") && !path.startsWith("seed/");
}

const sourceFiles = listTypeScriptFiles(SRC_DIR);
const productionFiles = sourceFiles.filter(isProductionModule);

test("no production module imports from the testing helper folder", () => {
  const offenders: string[] = [];
  for (const file of productionFiles) {
    const source = readFileSync(file, "utf8");
    if (/from\s+["'][^"']*testing\//.test(source) || /from\s+["'][^"']*\/testing\//.test(source)) {
      offenders.push(relative(SRC_DIR, file));
    }
  }
  assert.deepEqual(offenders, []);
});

test("no source file exports a module-level database", () => {
  const offenders: string[] = [];
  for (const file of sourceFiles) {
    const source = readFileSync(file, "utf8");
    if (/export\s+(const|let|var)\s+db\b/.test(source) || /export\s+default\s+openDatabase\s*\(/.test(source)) {
      offenders.push(relative(SRC_DIR, file));
    }
  }
  assert.deepEqual(offenders, []);
});

test("importing the database module never opens an in-memory database", () => {
  const clientSource = readFileSync(join(SRC_DIR, "db", "client.ts"), "utf8");
  assert.equal(clientSource.includes('openDatabase(":memory:")'), false);
  assert.equal(/\bopenDatabase\s*\(\s*":memory:"\s*\)/.test(clientSource), false);
});

test("createBookingHold lives in the testing helper and no service or route imports it", () => {
  const helperSource = readFileSync(join(SRC_DIR, "testing", "bookingHold.ts"), "utf8");
  assert.match(helperSource, /export async function createBookingHold\(/);

  const offenders: string[] = [];
  for (const file of productionFiles) {
    const source = readFileSync(file, "utf8");
    if (/\bcreateBookingHold\b/.test(source)) {
      offenders.push(relative(SRC_DIR, file));
    }
  }
  assert.deepEqual(offenders, []);
});

test("the composition module supplies every required app and runner dependency", () => {
  const result = openTestDatabase();
  try {
    const appDeps = productionAppDependencies(result.db);
    assert.ok(appDeps.escrowAdapter);
    assert.equal(typeof appDeps.reconcilerListEscrows, "function");
    assert.equal(typeof appDeps.rateLimit.store.hit, "function");
    assert.equal(typeof appDeps.rateLimit.now, "function");
    assert.equal(typeof appDeps.walletLoginAvailable, "boolean");

    const runnerDeps = productionRunnerDependencies(result.db);
    assert.equal(typeof runnerDeps.reconciler.configComplete, "function");
    assert.equal(typeof runnerDeps.reconciler.listEscrows, "function");
    assert.equal(typeof runnerDeps.owner, "string");
    assert.equal(typeof runnerDeps.now, "function");
  } finally {
    result.sqlite.close();
  }
});
