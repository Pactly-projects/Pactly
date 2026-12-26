import { parseTokensCss, resolveTokenValue } from "./tokenContrast";

export interface CssAnimationViolation {
  file: string;
  line: number;
  declaration: string;
  mediaContext: string;
}

/**
 * Scan a stylesheet and report any `animation` or `animation-name` declaration
 * that sits outside a `@media (prefers-reduced-motion: no-preference)` block.
 */
export function findUngatedCssAnimations(cssText: string, fileName: string): CssAnimationViolation[] {
  const violations: CssAnimationViolation[] = [];
  const lines = cssText.split(/\r?\n/);
  const blockStack: string[] = [];
  let inComment = false;

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i]!;
    if (inComment) {
      const endIdx = line.indexOf("*/");
      if (endIdx === -1) continue;
      line = line.slice(endIdx + 2);
      inComment = false;
    }
    line = line.replace(/\/\*.*?\*\//g, "");
    const startComment = line.indexOf("/*");
    if (startComment !== -1) {
      line = line.slice(0, startComment);
      inComment = true;
    }

    const segments = line.split(/([{}])/);
    for (let s = 0; s < segments.length; s++) {
      const part = segments[s]!;
      if (part === "{") {
        const prev = (segments[s - 1] ?? "").trim();
        blockStack.push(prev);
      } else if (part === "}") {
        blockStack.pop();
      } else if (/(?:^|;|\s)animation(?:-name)?\s*:\s*[^;]+/i.test(part)) {
        const insideNoPref = blockStack.some((ctx) =>
          /prefers-reduced-motion\s*:\s*no-preference/i.test(ctx),
        );
        if (!insideNoPref) {
          violations.push({
            file: fileName,
            line: i + 1,
            declaration: part.trim(),
            mediaContext: blockStack.filter((b) => b.startsWith("@media")).join(" > ") || "top-level",
          });
        }
      }
    }
  }

  return violations;
}

export interface ComputedTargetBox {
  tag: string;
  classes: string[];
  role?: string;
  hasDataIconButton: boolean;
  minWidthPx: number;
  minHeightPx: number;
}

function parsePx(raw: string | undefined, tokens: Record<string, string>): number {
  if (!raw) return 0;
  const resolved = resolveTokenValue(raw, tokens);
  const pxMatch = resolved.match(/^(\d+(?:\.\d+)?)px$/i);
  return pxMatch ? Number(pxMatch[1]) : 0;
}

function selectorMatchesElement(
  selector: string,
  el: { tag: string; classes: Set<string>; role?: string; hasDataIconButton: boolean },
): boolean {
  const simple = selector.trim();
  if (!simple || simple.includes(" ") || simple.includes(">") || simple.includes(":")) {
    return false;
  }
  if (simple === el.tag) return true;
  if (simple.startsWith(".") && el.classes.has(simple.slice(1))) return true;
  if (simple === '[role="button"]' && el.role === "button") return true;
  if (simple === "[data-icon-button]" && el.hasDataIconButton) return true;
  const tagClass = simple.match(/^([a-z0-9]+)\.([a-z0-9_-]+)$/i);
  if (tagClass && tagClass[1]!.toLowerCase() === el.tag && el.classes.has(tagClass[2]!)) {
    return true;
  }
  return false;
}

/** Compute rendered minimum target box (minWidth/minHeight in CSS px) for static HTML markup. */
export function computeRenderedControlSize(
  htmlMarkup: string,
  tokensCss: string,
  stylesheets: string[],
): ComputedTargetBox {
  const tagMatch = htmlMarkup.match(/^<\s*([a-z0-9]+)/i);
  if (!tagMatch) {
    throw new Error(`Unable to parse root element from markup: ${htmlMarkup}`);
  }
  const tag = tagMatch[1]!.toLowerCase();
  const classAttr = htmlMarkup.match(/\bclass="([^"]*)"/i)?.[1] ?? "";
  const classes = classAttr.split(/\s+/).filter(Boolean);
  const role = htmlMarkup.match(/\brole="([^"]*)"/i)?.[1];
  const hasDataIconButton = /\bdata-icon-button\b/i.test(htmlMarkup);
  const tokens = parseTokensCss(tokensCss).base;

  let minWidthPx = 0;
  let minHeightPx = 0;
  const el = { tag, classes: new Set(classes), role, hasDataIconButton };

  for (const sheet of stylesheets) {
    const clean = sheet.replace(/\/\*[\s\S]*?\*\//g, "");
    for (const rule of clean.matchAll(/([^{}@]+)\{([^{}]+)\}/g)) {
      const selectors = rule[1]!.split(",");
      if (!selectors.some((sel) => selectorMatchesElement(sel, el))) continue;
      const body = rule[2]!;
      const minW = body.match(/min-width\s*:\s*([^;]+);/i)?.[1];
      const minH = body.match(/min-height\s*:\s*([^;]+);/i)?.[1];
      const fixedW = body.match(/(?:^|;|\s)width\s*:\s*([^;]+);/i)?.[1];
      const fixedH = body.match(/(?:^|;|\s)height\s*:\s*([^;]+);/i)?.[1];
      minWidthPx = Math.max(minWidthPx, parsePx(minW, tokens), parsePx(fixedW, tokens));
      minHeightPx = Math.max(minHeightPx, parsePx(minH, tokens), parsePx(fixedH, tokens));
    }
  }

  return { tag, classes, role, hasDataIconButton, minWidthPx, minHeightPx };
}
