import assert from "node:assert/strict";
import { test } from "node:test";

import { checkPendingChange, lockfilesDifferOutsideRegistry, unapprovedInstallScripts } from "../src/dependency-guard.js";

test("a new dependency with an install script not in allowScripts fails", () => {
  const errors = unapprovedInstallScripts(
    { packages: {} },
    { packages: { "node_modules/evil": { hasInstallScript: true } } },
    { esbuild: true },
  );
  assert.deepEqual(errors, ["evil"]);
});

test("an existing install script is not reported again", () => {
  const errors = unapprovedInstallScripts(
    { packages: { "node_modules/better-sqlite3": { hasInstallScript: true } } },
    { packages: { "node_modules/better-sqlite3": { hasInstallScript: true } } },
    { "better-sqlite3": true },
  );
  assert.deepEqual(errors, []);
});

test("an allowed new install script passes", () => {
  const errors = unapprovedInstallScripts(
    { packages: {} },
    { packages: { "node_modules/allowed": { hasInstallScript: true } } },
    { allowed: true },
  );
  assert.deepEqual(errors, []);
});

test("a lockfile change without a manifest change fails", () => {
  const result = checkPendingChange({
    changedFiles: ["package-lock.json"],
    baseLock: { packages: { "node_modules/a": { version: "1.0.0" } } },
    headLock: { packages: { "node_modules/a": { version: "1.0.1" } } },
    allowScripts: {},
  });
  assert.equal(result.errors.length, 1);
  assert.match(result.errors[0]!, /without a matching package\.json/);
});

test("a lockfile change with a manifest change passes", () => {
  const result = checkPendingChange({
    changedFiles: ["package-lock.json", "backend/package.json"],
    baseLock: { packages: {} },
    headLock: { packages: { "node_modules/a": { version: "1.0.0" } } },
    allowScripts: {},
  });
  assert.deepEqual(result.errors, []);
});

test("registry URL differences do not count as a lockfile content change", () => {
  const base = { packages: { "node_modules/a": { version: "1.0.0", resolved: "https://registry.npmjs.org/a/-/a-1.0.0.tgz" } } };
  const head = { packages: { "node_modules/a": { version: "1.0.0", resolved: "https://mirror.example/a/-/a-1.0.0.tgz" } } };
  assert.equal(lockfilesDifferOutsideRegistry(base, head), false);
  assert.deepEqual(checkPendingChange({ changedFiles: ["package-lock.json"], baseLock: base, headLock: head, allowScripts: {} }).errors, []);
});

test("a new dependency version is a real lockfile content change", () => {
  const base = { packages: { "node_modules/a": { version: "1.0.0" } } };
  const head = { packages: { "node_modules/a": { version: "1.0.1" } } };
  assert.equal(lockfilesDifferOutsideRegistry(base, head), true);
});
