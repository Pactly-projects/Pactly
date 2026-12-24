/**
 * Issue #335: keep `backend/src/config.ts` and `.env.example` in agreement.
 *
 * Variables read outside `config.ts` (for example `VERCEL` or the seed-only
 * knobs) are listed in an explicit exemption set. A variable found in one file
 * and not the other fails the check.
 */

export const EXEMPT_ENV_VARS: readonly string[] = [
  "PACTLY_ENV_FILE",
  "VERCEL",
  "SEED_ADMIN_WALLET",
  "SEED_PROVIDER_WALLET",
  "PACTLY_DEMO_ADMIN_SECRET",
  "PACTLY_DEMO_PROFESSIONAL_SECRET",
  "PACTLY_DEMO_CLIENT_SECRET",
];

export interface EnvParityResult {
  /** Variables read by config.ts but absent from .env.example. */
  missing: string[];
  /** Variables listed in .env.example but not read by config.ts or exempt. */
  unused: string[];
}

/** Names of uppercase string literals in config.ts, which are the variable
 * names its helpers (`required`, `optional`, ...) read from the environment. */
export function configEnvVars(source: string): string[] {
  const names = new Set<string>();
  for (const match of source.matchAll(/"([A-Z][A-Z0-9_]+)"/g)) {
    const name = match[1];
    // A Stellar public key or contract id default is a value, not a variable.
    if (name && !/^[GC][A-Z2-7]{55}$/.test(name)) names.add(name);
  }
  return [...names].sort();
}

/** Keys with a non-comment `KEY=value` line in a `.env` file. */
export function envExampleVars(source: string): string[] {
  const names = new Set<string>();
  for (const line of source.split(/\r?\n/)) {
    const match = /^\s*([A-Z][A-Z0-9_]*)\s*=/.exec(line);
    if (match?.[1]) names.add(match[1]);
  }
  return [...names].sort();
}

export function checkEnvParity(
  configSource: string,
  envExampleSource: string,
  exempt: readonly string[] = EXEMPT_ENV_VARS,
): EnvParityResult {
  const exemptSet = new Set(exempt);
  const configVars = configEnvVars(configSource).filter((name) => !exemptSet.has(name));
  const exampleVars = envExampleVars(envExampleSource);
  const exampleSet = new Set(exampleVars);
  const configSet = new Set(configVars);

  return {
    missing: configVars.filter((name) => !exampleSet.has(name)),
    unused: exampleVars.filter((name) => !configSet.has(name) && !exemptSet.has(name)),
  };
}
