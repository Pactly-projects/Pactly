import assert from "node:assert/strict";
import { test } from "node:test";

import {
  collectNpmFindings,
  evaluateCargoAudit,
  evaluateNpmAudit,
  parseAllowlist,
  runtimePackageNames,
  severityRank,
} from "../src/audit-policy.js";

test("an expired allowlist entry fails and an active one passes", () => {
  const raw = [
    { ecosystem: "npm", package: "left-pad", advisory: "GHSA-1111-2222-3333", owner: "team", reason: "no fix", expires: "2026-01-01" },
    { ecosystem: "npm", package: "axios", advisory: "*", owner: "team", reason: "tracked", expires: "2099-01-01" },
  ];
  const result = parseAllowlist(raw, "2026-12-24");
  assert.deepEqual(result.errors, []);
  assert.equal(result.expired.length, 1);
  assert.equal(result.expired[0]?.package, "left-pad");
  assert.equal(result.active.length, 1);
  assert.equal(result.active[0]?.package, "axios");
});

test("an allowlist entry without owner, reason or expiry is rejected", () => {
  const result = parseAllowlist([{ package: "x", owner: "", reason: "r", expires: "2099-01-01" }], "2026-12-24");
  assert.equal(result.errors.length, 1);
  assert.match(result.errors[0] ?? "", /owner is required/);
});

test("runtime packages are separated from dev-only packages in the lockfile", () => {
  const runtime = runtimePackageNames({
    packages: {
      "node_modules/runtime": { dev: false },
      "node_modules/dev": { dev: true },
      "node_modules/shared": { dev: true },
      "backend/node_modules/shared": { dev: false },
    },
  });
  assert.equal(runtime.has("runtime"), true);
  assert.equal(runtime.has("dev"), false);
  assert.equal(runtime.has("shared"), true);
});

test("npm findings above the threshold fail unless allowlisted, dev findings use the lower priority threshold", () => {
  const audit = {
    vulnerabilities: {
      axios: {
        name: "axios",
        severity: "high",
        via: [{ source: 1, name: "axios", title: "axios issue", url: "https://github.com/advisories/GHSA-aaaa-bbbb-cccc", severity: "high" }],
      },
      vite: {
        name: "vite",
        severity: "critical",
        via: [{ source: 2, name: "vite", title: "vite issue", url: "https://github.com/advisories/GHSA-dddd-eeee-ffff", severity: "critical" }],
      },
      "dev-only-high": {
        name: "dev-only-high",
        severity: "high",
        via: [{ source: 3, name: "dev-only-high", title: "dev high", url: "https://github.com/advisories/GHSA-gggg-hhhh-iiii", severity: "high" }],
      },
    },
  };
  const lockfile = { packages: { "node_modules/axios": { dev: false }, "node_modules/vite": { dev: false }, "node_modules/dev-only-high": { dev: true } } };

  const failed = evaluateNpmAudit(audit, lockfile, [], "2026-12-24");
  assert.equal(failed.failures.length, 2, "runtime high and critical fail; dev-only high is reported only");
  assert.ok(failed.findings.some((finding) => finding.package === "dev-only-high" && finding.status === "reported"));

  const allowed = evaluateNpmAudit(
    audit,
    lockfile,
    [{ ecosystem: "npm", package: "axios", advisory: "GHSA-AAAA-BBBB-CCCC", owner: "team", reason: "tracked", expires: "2099-01-01" }],
    "2026-12-24",
  );
  assert.equal(allowed.failures.some((failure) => failure.includes("axios")), false);
  assert.equal(allowed.failures.length, 1);
  assert.match(allowed.report, /2026-12-24/);
});

test("a lockfile-only transitive finding is reported with its through-packages", () => {
  const findings = collectNpmFindings(
    { vulnerabilities: { "stellar-sdk": { name: "stellar-sdk", severity: "high", via: ["axios"] } } },
    { packages: { "node_modules/stellar-sdk": { dev: false } } },
  );
  assert.equal(findings.length, 1);
  assert.equal(findings[0]?.advisory, "transitive:axios");
  assert.equal(severityRank("high"), 3);
});

test("cargo findings fail unless their RUSTSEC advisory is allowlisted", () => {
  const payload = { vulnerabilities: { list: [{ advisory: { id: "RUSTSEC-2026-0001", package: "time", title: "issue", severity: "high" } }] } };
  const failed = evaluateCargoAudit(payload, [], "2026-12-24");
  assert.equal(failed.failures.length, 1);
  const allowed = evaluateCargoAudit(
    payload,
    [{ ecosystem: "cargo", package: "time", advisory: "RUSTSEC-2026-0001", owner: "team", reason: "no fix", expires: "2099-01-01" }],
    "2026-12-24",
  );
  assert.deepEqual(allowed.failures, []);
});
