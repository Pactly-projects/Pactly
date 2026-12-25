import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  evaluateTokenContrast,
  type ContrastManifest,
} from "../../frontend/src/lib/tokenContrast.ts";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, "..", "..");
const defaultTokensPath = path.join(repoRoot, "frontend", "src", "styles", "tokens.css");
const defaultManifestPath = path.join(repoRoot, "frontend", "src", "styles", "contrast-pairs.json");

export function runContrastCheck(
  tokensPath = defaultTokensPath,
  manifestPath = defaultManifestPath,
): { report: string; ok: boolean } {
  const cssText = fs.readFileSync(tokensPath, "utf8");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as ContrastManifest;
  const { measurements, failures } = evaluateTokenContrast(cssText, manifest);

  const lines: string[] = [
    "Pactly Design Token Contrast Audit",
    "==================================",
  ];
  for (const item of measurements) {
    const status = item.passed ? "PASS" : "FAIL";
    const modeTag = item.mode === "increased-contrast" ? " [prefers-contrast: more]" : "";
    const exemptTag = item.exemptFromWcagActive ? " (disabled-exempt, distinguishable >=2.0)" : "";
    lines.push(
      `[${status}] ${item.id}${modeTag}: ${item.resolvedForeground} on ${item.resolvedBackground} => ${item.ratio.toFixed(2)}:1 (min ${item.threshold.toFixed(2)}:1)${exemptTag}`,
    );
  }
  lines.push("");
  lines.push(
    `Checked ${measurements.length} token pairs (${failures.length} failed). Disabled rule: ${manifest.disabledRule}`,
  );

  return { report: lines.join("\n"), ok: failures.length === 0 };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const tokensArg = process.argv[2] ? path.resolve(process.argv[2]) : defaultTokensPath;
  const manifestArg = process.argv[3] ? path.resolve(process.argv[3]) : defaultManifestPath;
  const { report, ok } = runContrastCheck(tokensArg, manifestArg);
  console.log(report);
  if (!ok) {
    process.exitCode = 1;
  }
}
