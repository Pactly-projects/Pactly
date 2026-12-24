/**
 * CLI entry point for the environment-file parity check. Run with
 * `npm run -w scripts check:env`. Exits non-zero when a variable is missing
 * from `.env.example` or listed there without being read.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { checkEnvParity } from "./env-parity.js";

const root = fileURLToPath(new URL("../../", import.meta.url));
const configSource = readFileSync(`${root}backend/src/config.ts`, "utf8");
const envExampleSource = readFileSync(`${root}.env.example`, "utf8");
const result = checkEnvParity(configSource, envExampleSource);

if (result.missing.length > 0 || result.unused.length > 0) {
  if (result.missing.length > 0) {
    console.error(`Missing from .env.example: ${result.missing.join(", ")}`);
  }
  if (result.unused.length > 0) {
    console.error(`Listed in .env.example but not read by config.ts: ${result.unused.join(", ")}`);
  }
  process.exit(1);
}
console.log("config.ts and .env.example agree.");
