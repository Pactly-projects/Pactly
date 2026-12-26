/**
 * Issue #336: pull-request guards for dependency changes.
 *
 * - An install script on a **new** dependency (or one newly gaining an
 *   install script) must be named in the root package.json `allowScripts`
 *   map.
 * - `package-lock.json` may not change without a matching manifest change,
 *   except when the only difference is registry URL `resolved` fields (which
 *   differ between environments).
 */

export interface LockPackage {
  hasInstallScript?: boolean;
  dev?: boolean;
  resolved?: string;
  version?: string;
}

export interface Lockfile {
  packages?: Record<string, LockPackage>;
}

export interface PendingChange {
  changedFiles: string[];
  baseLock?: Lockfile | undefined;
  headLock?: Lockfile | undefined;
  allowScripts: Record<string, boolean>;
}

export interface GuardResult {
  errors: string[];
}

const MANIFEST_NAMES = ["package.json", "backend/package.json", "frontend/package.json", "scripts/package.json"];

function packageNameFromLockKey(key: string): string {
  const marker = "node_modules/";
  const index = key.lastIndexOf(marker);
  return index === -1 ? key : key.slice(index + marker.length);
}

/** Drops `resolved` so registry mirror differences do not count as content
 * changes. Arrays and nested objects are compared in stable key order. */
export function stripRegistryUrls(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stripRegistryUrls);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      if (key === "resolved") continue;
      out[key] = stripRegistryUrls((value as Record<string, unknown>)[key]);
    }
    return out;
  }
  return value;
}

export function lockfilesDifferOutsideRegistry(base: Lockfile | undefined, head: Lockfile | undefined): boolean {
  return JSON.stringify(stripRegistryUrls(base ?? {})) !== JSON.stringify(stripRegistryUrls(head ?? {}));
}

export function unapprovedInstallScripts(
  baseLock: Lockfile | undefined,
  headLock: Lockfile | undefined,
  allowScripts: Record<string, boolean>,
): string[] {
  const basePackages = baseLock?.packages ?? {};
  const headPackages = headLock?.packages ?? {};
  const unapproved: string[] = [];
  for (const [key, entry] of Object.entries(headPackages)) {
    if (!entry.hasInstallScript) continue;
    const before = basePackages[key];
    if (before?.hasInstallScript === true) continue;
    const name = packageNameFromLockKey(key);
    if (allowScripts[name] === true) continue;
    unapproved.push(name);
  }
  return [...new Set(unapproved)].sort();
}

export function checkPendingChange(change: PendingChange): GuardResult {
  const errors: string[] = [];
  const changed = new Set(change.changedFiles);
  const lockChanged = changed.has("package-lock.json");
  const manifestChanged = MANIFEST_NAMES.some((file) => changed.has(file)) || [...changed].some((file) => file.endsWith("package.json"));

  if (lockChanged && !manifestChanged && lockfilesDifferOutsideRegistry(change.baseLock, change.headLock)) {
    errors.push(
      "package-lock.json changed without a matching package.json change. Regenerate the lockfile with the manifest change.",
    );
  }

  const scripts = unapprovedInstallScripts(change.baseLock, change.headLock, change.allowScripts);
  if (scripts.length > 0) {
    errors.push(
      `New install script(s) found for: ${scripts.join(", ")}. Add each package to allowScripts in the root package.json with a reason in the pull request.`,
    );
  }

  return { errors };
}
