/**
 * Issue #336: shared policy for advisory reports and their reviewed
 * allowlist. A finding without a fix may be acknowledged in
 * `security/audit-allowlist.json` with an owner, a reason and an expiry
 * date; an expired entry fails the check just like an unacknowledged
 * finding above the severity threshold.
 */
export type Ecosystem = "npm" | "cargo";

export interface AuditAllowEntry {
  ecosystem?: Ecosystem;
  package: string;
  /** Advisory identifier (GHSA / npm source / RUSTSEC id), or `"*"` to
   * match every advisory for this package. */
  advisory?: string;
  severity?: string;
  owner: string;
  reason: string;
  /** ISO date `YYYY-MM-DD`. Entries before today fail the check. */
  expires: string;
}

export interface AllowlistResult {
  active: AuditAllowEntry[];
  expired: AuditAllowEntry[];
  errors: string[];
}

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function parseAllowlist(raw: unknown, today: string): AllowlistResult {
  const active: AuditAllowEntry[] = [];
  const expired: AuditAllowEntry[] = [];
  const errors: string[] = [];
  if (!Array.isArray(raw)) {
    return { active, expired, errors: ["security/audit-allowlist.json must be a JSON array."] };
  }
  raw.forEach((value, index) => {
    const where = `allowlist entry ${index + 1}`;
    if (!value || typeof value !== "object") {
      errors.push(`${where}: must be an object.`);
      return;
    }
    const entry = value as Record<string, unknown>;
    const problems: string[] = [];
    if (typeof entry.package !== "string" || entry.package.trim() === "") problems.push("package is required");
    if (typeof entry.owner !== "string" || entry.owner.trim() === "") problems.push("owner is required");
    if (typeof entry.reason !== "string" || entry.reason.trim() === "") problems.push("reason is required");
    if (typeof entry.expires !== "string" || !DATE_PATTERN.test(entry.expires) || Number.isNaN(Date.parse(entry.expires))) {
      problems.push("expires must be an ISO date (YYYY-MM-DD)");
    }
    if (entry.ecosystem !== undefined && entry.ecosystem !== "npm" && entry.ecosystem !== "cargo") {
      problems.push("ecosystem must be npm or cargo");
    }
    if (problems.length > 0) {
      errors.push(`${where}: ${problems.join(", ")}.`);
      return;
    }
    const parsed: AuditAllowEntry = {
      package: entry.package as string,
      owner: entry.owner as string,
      reason: entry.reason as string,
      expires: entry.expires as string,
      ...(entry.ecosystem !== undefined ? { ecosystem: entry.ecosystem as Ecosystem } : {}),
      ...(typeof entry.advisory === "string" ? { advisory: entry.advisory } : {}),
      ...(typeof entry.severity === "string" ? { severity: entry.severity } : {}),
    };
    if (parsed.expires < today) {
      expired.push(parsed);
    } else {
      active.push(parsed);
    }
  });
  return { active, expired, errors };
}

export function isAllowlisted(
  entry: { ecosystem: Ecosystem; package: string; advisory: string },
  allowlist: readonly AuditAllowEntry[],
): AuditAllowEntry | undefined {
  return allowlist.find(
    (allowed) =>
      (allowed.ecosystem === undefined || allowed.ecosystem === entry.ecosystem) &&
      allowed.package === entry.package &&
      (allowed.advisory === undefined || allowed.advisory === "*" || allowed.advisory === entry.advisory),
  );
}

const SEVERITY_RANK: Record<string, number> = {
  info: 0,
  low: 1,
  moderate: 2,
  medium: 2,
  high: 3,
  critical: 4,
  unknown: 3,
};

export function severityRank(severity: string): number {
  return SEVERITY_RANK[severity.toLowerCase()] ?? SEVERITY_RANK.unknown!;
}

/** Runtime findings fail at `high`; dev-only findings are reported
 * separately and fail only at `critical` (a lower priority). */
export const NPM_RUNTIME_THRESHOLD = "high";
export const NPM_DEV_THRESHOLD = "critical";

export interface NpmAuditVia {
  source?: number | string;
  name?: string;
  title?: string;
  url?: string;
  severity?: string;
}

export interface NpmAuditVulnerability {
  name: string;
  severity: string;
  via?: Array<string | NpmAuditVia>;
}

export interface NpmAuditReport {
  vulnerabilities?: Record<string, NpmAuditVulnerability>;
}

export interface LockfileLike {
  packages?: Record<string, { dev?: boolean }>;
}

/** Package names that appear as non-dev entries somewhere in the lockfile
 * are runtime dependencies; everything else is dev-only. */
export function runtimePackageNames(lockfile: LockfileLike): Set<string> {
  const runtime = new Set<string>();
  for (const [key, entry] of Object.entries(lockfile.packages ?? {})) {
    const marker = "node_modules/";
    const index = key.lastIndexOf(marker);
    if (index === -1) continue;
    const name = key.slice(index + marker.length);
    if (entry.dev !== true) runtime.add(name);
  }
  return runtime;
}

export interface NpmFinding {
  package: string;
  advisory: string;
  severity: string;
  title: string;
  devOnly: boolean;
}

function ghsaFromUrl(url: string | undefined): string | undefined {
  return url?.match(/GHSA-[a-z0-9-]+/i)?.[0].toUpperCase();
}

export function collectNpmFindings(audit: NpmAuditReport, lockfile: LockfileLike): NpmFinding[] {
  const runtime = runtimePackageNames(lockfile);
  const findings: NpmFinding[] = [];
  const seen = new Set<string>();
  const entries = Object.values(audit.vulnerabilities ?? {}).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const via = Array.isArray(entry.via) ? entry.via : [];
    const advisories = via.filter((value): value is NpmAuditVia => typeof value === "object" && value !== null);
    const devOnly = !runtime.has(entry.name);
    if (advisories.length > 0) {
      for (const advisory of advisories) {
        const packageName = advisory.name ?? entry.name;
        const id = ghsaFromUrl(advisory.url) ?? `npm:${advisory.source ?? advisory.name ?? "unknown"}`;
        const key = `${packageName}|${id}`;
        if (seen.has(key)) continue;
        seen.add(key);
        findings.push({
          package: packageName,
          advisory: id,
          severity: advisory.severity ?? entry.severity,
          title: advisory.title ?? `${packageName} advisory`,
          devOnly: !runtime.has(packageName),
        });
      }
    } else {
      const through = via.filter((value): value is string => typeof value === "string").sort();
      const key = `${entry.name}|${through.join(",")}`;
      if (seen.has(key)) continue;
      seen.add(key);
      findings.push({
        package: entry.name,
        advisory: `transitive:${through.join(",")}`,
        severity: entry.severity,
        title: through.length > 0 ? `Affected through ${through.join(", ")}` : `${entry.name} advisory`,
        devOnly,
      });
    }
  }
  return findings;
}

export interface NpmEvaluation {
  findings: Array<NpmFinding & { status: "allowed" | "reported" | "failed"; threshold: string }>;
  failures: string[];
  report: string;
}

export function evaluateNpmAudit(
  audit: NpmAuditReport,
  lockfile: LockfileLike,
  allowlist: readonly AuditAllowEntry[],
  today: string,
): NpmEvaluation {
  const findings = collectNpmFindings(audit, lockfile);
  const failures: string[] = [];
  const rows: string[] = [];
  const evaluated = findings.map((finding) => {
    const allowed = isAllowlisted({ ecosystem: "npm", package: finding.package, advisory: finding.advisory }, allowlist);
    const threshold = finding.devOnly ? NPM_DEV_THRESHOLD : NPM_RUNTIME_THRESHOLD;
    const aboveThreshold = severityRank(finding.severity) >= severityRank(threshold);
    let status: "allowed" | "reported" | "failed";
    if (allowed) {
      status = "allowed";
    } else if (aboveThreshold) {
      status = "failed";
      failures.push(
        `${finding.package} (${finding.advisory}, ${finding.severity}, ${finding.devOnly ? "dev-only" : "runtime"}): ` +
          `above the ${threshold} threshold and not in security/audit-allowlist.json.`,
      );
    } else {
      status = "reported";
    }
    rows.push(
      `| ${finding.package} | ${finding.advisory} | ${finding.severity} | ${finding.devOnly ? "dev-only" : "runtime"} | ${status} |`,
    );
    return { ...finding, status, threshold };
  });
  const report = [
    `## npm advisory report — ${today}`,
    "",
    `Threshold: runtime fails at **${NPM_RUNTIME_THRESHOLD}**, dev-only fails at **${NPM_DEV_THRESHOLD}** and is reported separately.`,
    "",
    "| Package | Advisory | Severity | Scope | Status |",
    "|---|---|---|---|---|",
    ...rows,
  ].join("\n");
  return { findings: evaluated, failures, report };
}

export interface CargoFinding {
  package: string;
  advisory: string;
  severity: string;
  title: string;
}

export interface CargoAuditPayload {
  vulnerabilities?: {
    list?: Array<{
      advisory?: { id?: string; package?: string; title?: string; severity?: string };
      package?: { name?: string };
    }>;
  };
}

export function collectCargoFindings(payload: CargoAuditPayload): CargoFinding[] {
  const list = payload.vulnerabilities?.list ?? [];
  const seen = new Set<string>();
  const findings: CargoFinding[] = [];
  for (const item of list) {
    const advisory = item.advisory ?? {};
    const packageName = advisory.package ?? item.package?.name ?? "unknown";
    const id = advisory.id ?? "RUSTSEC-UNKNOWN";
    const key = `${packageName}|${id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    findings.push({
      package: packageName,
      advisory: id,
      severity: advisory.severity ?? "high",
      title: advisory.title ?? `${packageName} advisory`,
    });
  }
  return findings;
}

export function evaluateCargoAudit(
  payload: CargoAuditPayload,
  allowlist: readonly AuditAllowEntry[],
  today: string,
): { failures: string[]; report: string } {
  const findings = collectCargoFindings(payload);
  const failures: string[] = [];
  const rows = findings.map((finding) => {
    const allowed = isAllowlisted({ ecosystem: "cargo", package: finding.package, advisory: finding.advisory }, allowlist);
    if (!allowed) {
      failures.push(`${finding.package} (${finding.advisory}): cargo advisory not in security/audit-allowlist.json.`);
    }
    return `| ${finding.package} | ${finding.advisory} | ${finding.severity} | ${allowed ? "allowed" : "failed"} |`;
  });
  const report = [
    `## cargo advisory report — ${today}`,
    "",
    "| Crate | Advisory | Severity | Status |",
    "|---|---|---|---|",
    ...(rows.length > 0 ? rows : ["| — | no advisories | — | passed |"]),
  ].join("\n");
  return { failures, report };
}
