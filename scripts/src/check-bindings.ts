/**
 * Regenerates the escrow bindings into a temporary file and fails when the
 * committed copy differs. Wired into the root `npm test` path so a contract
 * change without regenerated bindings cannot land unnoticed.
 *
 * Line endings are normalised before the comparison so a Windows checkout
 * does not fail on CRLF alone.
 */
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { buildContract } from "./cli.js";
import { generateBindings, DEFAULT_BINDINGS_PATH } from "./generate-bindings.js";
import { normalizeNewlines } from "./bindings.js";

export function checkBindings(options: { committedPath?: string; wasmPath?: string } = {}): void {
  const committedPath = options.committedPath ?? DEFAULT_BINDINGS_PATH;
  const wasmPath = options.wasmPath ?? buildContract();
  const tempDir = mkdtempSync(join(tmpdir(), "pactly-bindings-"));
  const generatedPath = join(tempDir, "escrow-bindings.ts");
  generateBindings({ wasmPath, outPath: generatedPath });

  const committed = normalizeNewlines(readFileSync(committedPath, "utf8"));
  const generated = normalizeNewlines(readFileSync(generatedPath, "utf8"));
  if (committed !== generated) {
    throw new Error(
      `Escrow contract bindings drifted from the committed file at ${committedPath}. ` +
        "Regenerate with `npm run contracts:bindings` and commit the result.",
    );
  }
}

const invokedDirectly = process.argv[1] !== undefined && fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (invokedDirectly) {
  try {
    checkBindings();
    console.error("[bindings] committed escrow bindings match the contract spec");
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}
