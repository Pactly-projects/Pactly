/**
 * CLI entry point for the pull-request dependency guard. Reads git diff and
 * lockfile contents from a base revision (default: `origin/main` or the
 * `BASE_SHA` environment variable provided by CI). Exits non-zero on a
 * policy violation.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { checkPendingChange, type Lockfile } from "./dependency-guard.js";

const root = fileURLToPath(new URL("../../", import.meta.url));
const baseArg = process.argv.indexOf("--base");
const base = baseArg !== -1 ? process.argv[baseArg + 1] : process.env.BASE_SHA;

function git(args: string[]): string {
  return execFileSync("git", args, { cwd: root, encoding: "utf8" });
}

function showLock(revision: string): Lockfile | undefined {
  try {
    return JSON.parse(git(["show", `${revision}:package-lock.json`])) as Lockfile;
  } catch {
    return undefined;
  }
}

const changedFiles = base
  ? git(["diff", "--name-only", `${base}...HEAD`]).split(/\r?\n/).filter(Boolean)
  : git(["diff", "--name-only", "HEAD~1...HEAD"]).split(/\r?\n/).filter(Boolean);
const baseRevision = base ?? "HEAD~1";
const headLock = JSON.parse(readFileSync(`${root}package-lock.json`, "utf8")) as Lockfile;
const manifest = JSON.parse(readFileSync(`${root}package.json`, "utf8")) as { allowScripts?: Record<string, boolean> };

const result = checkPendingChange({
  changedFiles,
  baseLock: showLock(baseRevision),
  headLock,
  allowScripts: manifest.allowScripts ?? {},
});

if (result.errors.length > 0) {
  for (const error of result.errors) console.error(error);
  process.exit(1);
}
console.log("Dependency guard passed.");
