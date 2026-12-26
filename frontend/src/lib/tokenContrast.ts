export type ContrastKind = "normalText" | "largeText" | "nonText" | "disabled";

export interface ContrastThresholds {
  normalText: number;
  largeText: number;
  nonText: number;
  disabledDistinguishable: number;
  increasedContrastNormalText: number;
  increasedContrastNonText: number;
}

export interface ContrastPairSpec {
  id: string;
  foreground: string;
  background: string;
  backdrop?: string;
  overImage?: boolean;
  kind: ContrastKind;
  usage: string;
  checkIncreasedContrast?: boolean;
}

export interface ContrastManifest {
  thresholds: ContrastThresholds;
  disabledRule: string;
  pairs: ContrastPairSpec[];
}

export interface RgbaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface PairMeasurement {
  id: string;
  mode: "default" | "increased-contrast";
  kind: ContrastKind;
  usage: string;
  foregroundExpr: string;
  backgroundExpr: string;
  resolvedForeground: string;
  resolvedBackground: string;
  ratio: number;
  threshold: number;
  exemptFromWcagActive: boolean;
  passed: boolean;
}

export interface ParsedTokenPalettes {
  base: Record<string, string>;
  increasedContrast: Record<string, string>;
}

/** Extract `:root` custom properties and `@media (prefers-contrast: more)` overrides from tokens.css. */
export function parseTokensCss(cssText: string): ParsedTokenPalettes {
  const stripped = cssText.replace(/\/\*[\s\S]*?\*\//g, "");
  const increasedBlockMatch = stripped.match(
    /@media\s*\(\s*prefers-contrast\s*:\s*more\s*\)\s*\{([\s\S]*?\})\s*\}/i,
  );
  const baseSource = increasedBlockMatch ? stripped.replace(increasedBlockMatch[0], "") : stripped;

  const extractProps = (block: string): Record<string, string> => {
    const map: Record<string, string> = {};
    for (const match of block.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
      map[match[1]!] = match[2]!.trim();
    }
    return map;
  };

  const base = extractProps(baseSource);
  const increasedOverrides = increasedBlockMatch ? extractProps(increasedBlockMatch[1]!) : {};
  return {
    base,
    increasedContrast: { ...base, ...increasedOverrides },
  };
}

export function resolveTokenValue(
  expr: string,
  tokens: Record<string, string>,
  seen: Set<string> = new Set(),
): string {
  const trimmed = expr.trim();
  if (trimmed.startsWith("--")) {
    if (seen.has(trimmed)) {
      throw new Error(`Circular CSS custom property reference: ${trimmed}`);
    }
    const raw = tokens[trimmed];
    if (!raw) {
      throw new Error(`Unknown CSS custom property in contrast manifest: ${trimmed}`);
    }
    const nextSeen = new Set(seen);
    nextSeen.add(trimmed);
    return resolveTokenValue(raw, tokens, nextSeen);
  }
  const varMatch = trimmed.match(/^var\(\s*(--[a-z0-9-]+)\s*\)$/i);
  if (varMatch) {
    return resolveTokenValue(varMatch[1]!, tokens, seen);
  }
  return trimmed;
}

export function parseColorString(value: string): RgbaColor {
  const trimmed = value.trim().toLowerCase();
  if (trimmed.startsWith("#")) {
    const hex = trimmed.slice(1);
    if (hex.length === 3) {
      return {
        r: parseInt(hex[0]! + hex[0]!, 16),
        g: parseInt(hex[1]! + hex[1]!, 16),
        b: parseInt(hex[2]! + hex[2]!, 16),
        a: 1,
      };
    }
    if (hex.length === 6) {
      return {
        r: parseInt(hex.slice(0, 2), 16),
        g: parseInt(hex.slice(2, 4), 16),
        b: parseInt(hex.slice(4, 6), 16),
        a: 1,
      };
    }
  }
  const rgbaMatch = trimmed.match(
    /^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)(?:\s*,\s*(\d+(?:\.\d+)?))?\s*\)$/,
  );
  if (rgbaMatch) {
    return {
      r: Number(rgbaMatch[1]),
      g: Number(rgbaMatch[2]),
      b: Number(rgbaMatch[3]),
      a: rgbaMatch[4] !== undefined ? Number(rgbaMatch[4]) : 1,
    };
  }
  throw new Error(`Unsupported colour syntax: "${value}"`);
}

/** Alpha-composite `foreground` over an opaque `backdrop` (Porter-Duff source-over). */
export function compositeOver(foreground: RgbaColor, backdrop: RgbaColor): RgbaColor {
  const alpha = Math.max(0, Math.min(1, foreground.a));
  return {
    r: Math.round(foreground.r * alpha + backdrop.r * (1 - alpha)),
    g: Math.round(foreground.g * alpha + backdrop.g * (1 - alpha)),
    b: Math.round(foreground.b * alpha + backdrop.b * (1 - alpha)),
    a: 1,
  };
}

export function formatHex(color: RgbaColor): string {
  const toHex = (channel: number) => Math.max(0, Math.min(255, Math.round(channel))).toString(16).padStart(2, "0");
  return `#${toHex(color.r)}${toHex(color.g)}${toHex(color.b)}`;
}

export function relativeLuminance(color: RgbaColor): number {
  const linearize = (channel: number) => {
    const srgb = channel / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linearize(color.r) + 0.7152 * linearize(color.g) + 0.0722 * linearize(color.b);
}

export function contrastRatio(fg: RgbaColor, bg: RgbaColor): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function measurePairInPalette(
  pair: ContrastPairSpec,
  tokens: Record<string, string>,
  thresholds: ContrastThresholds,
  mode: "default" | "increased-contrast",
): PairMeasurement {
  if (pair.overImage && !pair.backdrop) {
    throw new Error(`Image-overlay pair "${pair.id}" must declare an explicit backdrop colour.`);
  }
  const rawBg = parseColorString(resolveTokenValue(pair.background, tokens));
  if (rawBg.a < 1 && !pair.backdrop) {
    throw new Error(`Semi-transparent background on "${pair.id}" requires an explicit backdrop.`);
  }
  const backdropColor = pair.backdrop
    ? parseColorString(resolveTokenValue(pair.backdrop, tokens))
    : { r: 255, g: 255, b: 255, a: 1 };
  const compositedBg = rawBg.a < 1 ? compositeOver(rawBg, backdropColor) : rawBg;

  const rawFg = parseColorString(resolveTokenValue(pair.foreground, tokens));
  const compositedFg = rawFg.a < 1 ? compositeOver(rawFg, compositedBg) : rawFg;
  const ratio = contrastRatio(compositedFg, compositedBg);

  const threshold =
    mode === "increased-contrast"
      ? pair.kind === "nonText"
        ? thresholds.increasedContrastNonText
        : thresholds.increasedContrastNormalText
      : pair.kind === "normalText"
        ? thresholds.normalText
        : pair.kind === "largeText"
          ? thresholds.largeText
          : pair.kind === "nonText"
            ? thresholds.nonText
            : thresholds.disabledDistinguishable;

  return {
    id: pair.id,
    mode,
    kind: pair.kind,
    usage: pair.usage,
    foregroundExpr: pair.foreground,
    backgroundExpr: pair.background,
    resolvedForeground: formatHex(compositedFg),
    resolvedBackground: formatHex(compositedBg),
    ratio,
    threshold,
    exemptFromWcagActive: pair.kind === "disabled",
    passed: ratio >= threshold,
  };
}

export function evaluateTokenContrast(cssText: string, manifest: ContrastManifest): {
  measurements: PairMeasurement[];
  failures: PairMeasurement[];
} {
  const palettes = parseTokensCss(cssText);
  const measurements: PairMeasurement[] = [];
  for (const pair of manifest.pairs) {
    measurements.push(measurePairInPalette(pair, palettes.base, manifest.thresholds, "default"));
    if (pair.checkIncreasedContrast) {
      measurements.push(
        measurePairInPalette(pair, palettes.increasedContrast, manifest.thresholds, "increased-contrast"),
      );
    }
  }
  return {
    measurements,
    failures: measurements.filter((item) => !item.passed),
  };
}
