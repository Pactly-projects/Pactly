/**
 * Issue #336: check a saved `cargo audit --json` report against
 * `security/audit-allowlist.json`. Prints a dated report and appends it to
 * the workflow summary when running in CI.
 */
import { appendFileSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { evaluateCargoAudit, parseAllowlist, type CargoAuditPayload } from "./audit-policy.js";

const root = fileURLToPath(new URL("../../", import.meta.url));

function arg(name: string, fallback: string): string {
  const index = process.argv.indexOf(name);
  return index !== -1 && process.argv[index + 1] ? process.argv[index + 1]! : fallback;
}

const reportPath = arg("--report", `${root}cargo-audit.json`);
const allowlistPath = arg("--allowlist", `${root}security/audit-allowlist.json`);
const today = arg("--today", new Date().toISOString().slice(0, 10));

const payload = JSON.parse(readFileSync(reportPath, "utf8")) as CargoAuditPayload;
const allowlist = parseAllowlist(JSON.parse(readFileSync(allowlistPath, "utf8")), today);
const errors = [
  ...allowlist.errors,
  ...allowlist.expired.map((entry) => `allowlist entry for ${entry.package} expired on ${entry.expires}.`),
];
const evaluation = evaluateCargoAudit(payload, allowlist.active, today);

console.log(evaluation.report);
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${evaluation.report}\n`);
}

const failures = [...errors, ...evaluation.failures];
if (failures.length > 0) {
  for (const failure of failures) console.error(`cargo audit: ${failure}`);
  process.exit(1);
}
console.log("cargo audit passed.");
