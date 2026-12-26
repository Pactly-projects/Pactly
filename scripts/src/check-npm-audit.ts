/**
 * Issue #336: check a saved `npm audit --json` report against the documented
 * runtime/dev thresholds and `security/audit-allowlist.json`. Prints a dated
 * report and appends it to the workflow summary when running in CI.
 */
import { appendFileSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import {
  collectNpmFindings,
  evaluateNpmAudit,
  parseAllowlist,
  type LockfileLike,
  type NpmAuditReport,
} from "./audit-policy.js";

const root = fileURLToPath(new URL("../../", import.meta.url));

function arg(name: string, fallback: string): string {
  const index = process.argv.indexOf(name);
  return index !== -1 && process.argv[index + 1] ? process.argv[index + 1]! : fallback;
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

const auditPath = arg("--audit", `${root}npm-audit.json`);
const lockfilePath = arg("--lockfile", `${root}package-lock.json`);
const allowlistPath = arg("--allowlist", `${root}security/audit-allowlist.json`);
const today = arg("--today", todayIso());

const audit = JSON.parse(readFileSync(auditPath, "utf8")) as NpmAuditReport;
const lockfile = JSON.parse(readFileSync(lockfilePath, "utf8")) as LockfileLike;

if (process.argv.includes("--suggest")) {
  // Developer helper: print reviewed entries for current findings so a human
  // can edit owner/reason/expiry before committing them.
  const entries = collectNpmFindings(audit, lockfile).map((finding) => ({
    ecosystem: "npm",
    package: finding.package,
    advisory: finding.advisory,
    owner: "Pactly maintainers",
    reason: "Existing finding in the lockfile; upgrade tracked outside issue #336.",
    expires: "2027-03-31",
  }));
  console.log(JSON.stringify(entries, null, 2));
  process.exit(0);
}

const allowlistRaw = JSON.parse(readFileSync(allowlistPath, "utf8")) as unknown;
const allowlist = parseAllowlist(allowlistRaw, today);
const errors = [...allowlist.errors, ...allowlist.expired.map((entry) => `allowlist entry for ${entry.package} expired on ${entry.expires}.`)];

const evaluation = evaluateNpmAudit(audit, lockfile, allowlist.active, today);
const report = [
  evaluation.report,
  allowlist.expired.length > 0
    ? `\nExpired allowlist entries: ${allowlist.expired.map((entry) => `${entry.package} (${entry.expires})`).join(", ")}`
    : "",
]
  .filter(Boolean)
  .join("\n");
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${report}\n`);
}

const failures = [...errors, ...evaluation.failures];
if (failures.length > 0) {
  for (const failure of failures) console.error(`npm audit: ${failure}`);
  process.exit(1);
}
console.log(`npm audit passed (${evaluation.findings.length} finding(s) reviewed).`);
