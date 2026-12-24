import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

import { checkEnvParity, configEnvVars, envExampleVars } from "../src/env-parity.js";

const root = fileURLToPath(new URL("../../", import.meta.url));

test("configEnvVars reads uppercase literal names and ignores status codes", () => {
  const source = `
    const a = required("STELLAR_NETWORK_PASSPHRASE");
    const b = optional("PACTLY_RP_ID", "localhost");
    const code = "NOT_ADMIN";
  `;
  assert.deepEqual(configEnvVars(source), ["NOT_ADMIN", "PACTLY_RP_ID", "STELLAR_NETWORK_PASSPHRASE"]);
});

test("envExampleVars ignores commented examples", () => {
  const source = `
# COMMENTED=1
BACKEND_PORT=3001
PACTLY_RP_ID=
`;
  assert.deepEqual(envExampleVars(source), ["BACKEND_PORT", "PACTLY_RP_ID"]);
});

test("checkEnvParity fails when config.ts names a variable missing from .env.example", () => {
  const result = checkEnvParity(`required("NEW_VAR");`, `OTHER_VAR=1\n`, []);
  assert.deepEqual(result.missing, ["NEW_VAR"]);
  assert.deepEqual(result.unused, ["OTHER_VAR"]);
});

test("checkEnvParity ignores explicitly exempt variables", () => {
  const result = checkEnvParity(`required("NEW_VAR");`, `NEW_VAR=\nVERCEL=1\n`, ["VERCEL"]);
  assert.deepEqual(result, { missing: [], unused: [] });
});

test("the repository config.ts and .env.example agree", () => {
  const configSource = readFileSync(`${root}backend/src/config.ts`, "utf8");
  const envExampleSource = readFileSync(`${root}.env.example`, "utf8");
  assert.deepEqual(checkEnvParity(configSource, envExampleSource), { missing: [], unused: [] });
});
