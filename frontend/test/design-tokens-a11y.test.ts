import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { LockButton } from "../src/components/LockButton";
import { computeRenderedControlSize, findUngatedCssAnimations } from "../src/lib/a11yStyleAudit";
import { readPrefersReducedMotion } from "../src/lib/motionPreference";
import {
  compositeOver,
  evaluateTokenContrast,
  type ContrastManifest,
} from "../src/lib/tokenContrast";

const testDir = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(testDir, "..");
const stylesDir = path.join(frontendDir, "src", "styles");
const tokensCss = fs.readFileSync(path.join(stylesDir, "tokens.css"), "utf8");
const baseCss = fs.readFileSync(path.join(stylesDir, "base.css"), "utf8");
const editorialCss = fs.readFileSync(path.join(stylesDir, "editorial.css"), "utf8");
const manifest = JSON.parse(
  fs.readFileSync(path.join(stylesDir, "contrast-pairs.json"), "utf8"),
) as ContrastManifest;

function collectSourceFiles(dir: string, extRegex: RegExp): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectSourceFiles(full, extRegex));
    } else if (extRegex.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

test("all declared design-token contrast pairs pass normal, large, non-text, focus and high-contrast thresholds", () => {
  const { measurements, failures } = evaluateTokenContrast(tokensCss, manifest);
  assert.ok(measurements.length >= 45);
  assert.deepEqual(
    failures.map((f) => `${f.id}:${f.mode}=${f.ratio.toFixed(2)}`),
    [],
  );
  const darkFocus = measurements.find((m) => m.id === "focus-ring-on-escrow");
  assert.ok(darkFocus && darkFocus.ratio >= 15, "focus ring must remain high-contrast on dark escrow lane");
});

test("contrast evaluator fails when a token pair drops below threshold or omits an image backdrop", () => {
  const degradedCss = tokensCss.replace("--color-muted: #6e6555;", "--color-muted: #7a7160;");
  const { failures } = evaluateTokenContrast(degradedCss, manifest);
  const failingIds = failures.map((f) => f.id);
  assert.ok(failingIds.includes("muted-on-paper"));
  assert.ok(failingIds.includes("muted-on-canvas"));

  const composited = compositeOver({ r: 23, g: 20, b: 14, a: 0.8 }, { r: 255, g: 255, b: 255, a: 1 });
  assert.deepEqual(composited, { r: 69, g: 67, b: 62, a: 1 });

  assert.throws(
    () =>
      evaluateTokenContrast(tokensCss, {
        ...manifest,
        pairs: [
          {
            id: "missing-image-backdrop",
            foreground: "#ffffff",
            background: "--color-image-scrim",
            overImage: true,
            kind: "normalText",
            usage: "Test missing backdrop",
          },
        ],
      }),
    /must declare an explicit backdrop/,
  );
});

test("no CSS animation declaration exists outside prefers-reduced-motion: no-preference and all TSX components use the single motion hook", () => {
  const cssFiles = collectSourceFiles(stylesDir, /\.css$/i);
  const cssViolations = cssFiles.flatMap((file) =>
    findUngatedCssAnimations(fs.readFileSync(file, "utf8"), path.relative(frontendDir, file)),
  );
  assert.deepEqual(cssViolations, []);

  // Confirm the scanner catches an ungated animation declaration
  const detected = findUngatedCssAnimations(".bad { animation: spin 1s linear infinite; }", "bad.css");
  assert.equal(detected.length, 1);

  const tsFiles = collectSourceFiles(path.join(frontendDir, "src"), /\.(ts|tsx)$/i);
  const hookFile = path.normalize(path.join(frontendDir, "src", "lib", "motionPreference.ts"));
  for (const file of tsFiles) {
    if (path.normalize(file) === hookFile || file.endsWith(".test.ts")) continue;
    const source = fs
      .readFileSync(file, "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\/\/.*$/gm, "");
    assert.equal(
      /\buseReducedMotion\b/.test(source),
      false,
      `${path.relative(frontendDir, file)} must use usePrefersReducedMotion from lib/motionPreference`,
    );
    assert.equal(
      /prefers-reduced-motion/.test(source),
      false,
      `${path.relative(frontendDir, file)} must not query prefers-reduced-motion inline`,
    );
  }

  assert.equal(readPrefersReducedMotion(undefined), false);
  assert.equal(readPrefersReducedMotion({ matchMedia: () => ({ matches: true }) }), true);
  assert.equal(readPrefersReducedMotion({ matchMedia: () => ({ matches: false }) }), false);
});

test("rendered buttons, links styled as buttons and icon buttons enforce >= 44x44 CSS px target size", () => {
  const stylesheets = [baseCss, editorialCss];
  const lockGroupHtml = renderToStaticMarkup(
    React.createElement(LockButton, { depositAmount: "10000000", onClick: () => undefined }),
  );
  const lockBtnHtml = lockGroupHtml.match(/<button[^>]*>[\s\S]*?<\/button>/)?.[0];
  assert.ok(lockBtnHtml, "LockButton must render a <button>");

  const controls = [
    lockBtnHtml,
    renderToStaticMarkup(React.createElement("button", { type: "button", className: "button-primary" }, "Continue")),
    renderToStaticMarkup(React.createElement("button", { type: "button", className: "button-secondary" }, "Preview")),
    renderToStaticMarkup(React.createElement("button", { type: "button", className: "button-ghost" }, "Cancel")),
    renderToStaticMarkup(React.createElement("a", { href: "/providers/apply", className: "button-ghost" }, "List your shop")),
    renderToStaticMarkup(React.createElement("a", { href: "/book/1", className: "button-primary" }, "Book slot")),
    renderToStaticMarkup(React.createElement("a", { href: "/book/1", className: "editorial-cta" }, "Lock slot")),
    renderToStaticMarkup(React.createElement("button", { type: "button", className: "icon-button", "aria-label": "Close" }, "×")),
    renderToStaticMarkup(React.createElement("button", { type: "button", className: "category-tab" }, "Therapy")),
    renderToStaticMarkup(React.createElement("button", { type: "button", className: "editorial-filters-trigger" }, "Filters")),
  ];

  for (const markup of controls) {
    const box = computeRenderedControlSize(markup, tokensCss, stylesheets);
    assert.ok(box.minWidthPx >= 44, `Expected minWidth >= 44px for ${markup}, got ${box.minWidthPx}px`);
    assert.ok(box.minHeightPx >= 44, `Expected minHeight >= 44px for ${markup}, got ${box.minHeightPx}px`);
  }
});

test("focus rings on dark surfaces and 320px / 200% zoom responsive grid tracks remain usable", () => {
  assert.match(baseCss, /\.escrow-lane\s+:focus-visible[\s\S]*?outline-color:\s*var\(--color-focus-ring-on-dark\)/);
  assert.match(editorialCss, /\.editorial-controls\s*\{[\s\S]*?flex-wrap:\s*wrap/);

  for (const css of [baseCss, editorialCss]) {
    for (const match of css.matchAll(/minmax\(\s*(\d+)px\s*,/g)) {
      const trackMinPx = Number(match[1]);
      assert.ok(
        trackMinPx <= 160,
        `Unguarded minmax(${trackMinPx}px, ...) overflows 320px viewports at 200% zoom; wrap with min(100%, ${trackMinPx}px)`,
      );
    }
  }
});
