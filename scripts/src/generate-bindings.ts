/**
 * Builds nothing itself: reads the already-built escrow wasm and writes the
 * TypeScript bindings the backend imports. `npm run contracts:bindings`
 * builds the wasm first. No network access.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describeWasm, renderBindings, wasmSha256 } from "./bindings.js";

const repoRoot = fileURLToPath(new URL("../../", import.meta.url));
export const DEFAULT_WASM_PATH = resolve(
  repoRoot,
  "contracts/escrow/target/wasm32v1-none/release/pactly_escrow.wasm",
);
export const DEFAULT_BINDINGS_PATH = resolve(repoRoot, "backend/src/chain/generated/escrow-bindings.ts");

export function generateBindings(options: { wasmPath?: string; outPath?: string } = {}): string {
  const wasmPath = options.wasmPath ?? DEFAULT_WASM_PATH;
  const outPath = options.outPath ?? DEFAULT_BINDINGS_PATH;
  const wasm = readFileSync(wasmPath);
  const rendered = renderBindings(describeWasm(wasm), wasmSha256(wasm));
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, rendered);
  return rendered;
}

const invokedDirectly = process.argv[1] !== undefined && fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (invokedDirectly) {
  const outFlag = process.argv.indexOf("--out");
  const wasmFlag = process.argv.indexOf("--wasm");
  generateBindings({
    wasmPath: wasmFlag >= 0 ? process.argv[wasmFlag + 1] : undefined,
    outPath: outFlag >= 0 ? process.argv[outFlag + 1] : undefined,
  });
}
