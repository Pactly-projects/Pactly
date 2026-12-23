/**
 * Automated documentation consistency checks (Issue #365).
 *
 * Parses the Mermaid `stateDiagram-v2` diagrams in `docs/booking-lifecycle.md`
 * and fails whenever their states or transitions differ from the canonical
 * transition tables in `backend/src/services/bookingTransitions.ts` and
 * `ESCROW_STATES` / `BALANCE_STATES` / `DISPUTE_REASONS` in `backend/src/db/schema.ts`.
 *
 * Also verifies that:
 * - Off-chain hold states are explicitly marked as off-chain in `docs/booking-lifecycle.md`.
 * - Every `#[contractimpl]` entry point, `Error` variant + discriminant, and
 *   `#[contractevent]` struct in `contracts/escrow/src/` appears in `docs/contract.md`.
 * - Removed root summary files do not exist and are not referenced anywhere in
 *   code comments, tests, docs, or `README.md`.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { BALANCE_STATES, DISPUTE_REASONS, ESCROW_STATES } from "../src/db/schema.js";
import {
  BALANCE_STATE_NODES,
  BALANCE_STATE_TRANSITIONS,
  BOOKING_HOLD_STATES,
  BOOKING_HOLD_TRANSITIONS,
  ESCROW_STATE_NODES,
  ESCROW_STATE_TRANSITIONS,
  OFF_CHAIN_HOLD_STATES,
  type StateTransition,
} from "../src/services/bookingTransitions.js";

const REPO_ROOT = resolve(fileURLToPath(new URL("../../", import.meta.url)));
const LIFECYCLE_DOC_PATH = join(REPO_ROOT, "docs/booking-lifecycle.md");
const CONTRACT_DOC_PATH = join(REPO_ROOT, "docs/contract.md");
const ARCHITECTURE_DOC_PATH = join(REPO_ROOT, "docs/architecture.md");
const MONEY_DOC_PATH = join(REPO_ROOT, "docs/money.md");
const README_PATH = join(REPO_ROOT, "README.md");

const REMOVED_ROOT_SUMMARIES = [
  "IMPLEMENTATION_SUMMARY.md",
  "ISSUE_48_FIX_SUMMARY.md",
  "ISSUE_50_SUMMARY.md",
  "ISSUE_51_SUMMARY.md",
  "WEEKLY_AVAILABILITY_INTEGRATION.md",
  "pr_body.md",
] as const;

interface ParsedMermaidStateDiagram {
  states: Set<string>;
  transitions: Set<string>;
}

/**
 * Extracts the Mermaid `stateDiagram-v2` block immediately following
 * `<!-- diagram:<tag> -->` and parses every non-pseudo state and edge.
 */
function parseTaggedStateDiagram(markdown: string, tag: string): ParsedMermaidStateDiagram {
  const escapedTag = tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const blockRegex = new RegExp(
    `<!--\\s*diagram:${escapedTag}\\s*-->\\s*\`\`\`mermaid\\s*([\\s\\S]*?)\`\`\``,
    "m",
  );
  const match = blockRegex.exec(markdown);
  assert.ok(match?.[1], `Missing Mermaid block tagged <!-- diagram:${tag} --> in docs/booking-lifecycle.md`);

  const body = match[1];
  assert.ok(
    body.includes("stateDiagram-v2"),
    `Diagram ${tag} must be a Mermaid stateDiagram-v2 block`,
  );

  const states = new Set<string>();
  const transitions = new Set<string>();
  let inNoteBlock = false;

  for (const rawLine of body.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("%%") || line.startsWith("stateDiagram")) continue;
    if (/^note\s+/i.test(line)) {
      if (!line.includes(":")) inNoteBlock = true;
      continue;
    }
    if (/^end\s+note$/i.test(line)) {
      inNoteBlock = false;
      continue;
    }
    if (inNoteBlock) continue;

    const edgeMatch = /^(\[\*\]|[a-zA-Z0-9_]+)\s*-->\s*(\[\*\]|[a-zA-Z0-9_]+)(?:\s*:.*)?$/.exec(line);
    if (!edgeMatch) continue;
    const from = edgeMatch[1]!;
    const to = edgeMatch[2]!;
    if (from !== "[*]") states.add(from);
    if (to !== "[*]") states.add(to);
    if (from !== "[*]" && to !== "[*]") {
      transitions.add(`${from}->${to}`);
    }
  }

  return { states, transitions };
}

function transitionSet<T extends string>(rows: readonly StateTransition<T>[]): Set<string> {
  return new Set(rows.map((row) => `${row.from}->${row.to}`));
}

test("all four required architecture and reference docs exist and are linked from README.md", () => {
  for (const file of [ARCHITECTURE_DOC_PATH, LIFECYCLE_DOC_PATH, MONEY_DOC_PATH, CONTRACT_DOC_PATH]) {
    assert.ok(existsSync(file), `Expected doc file to exist: ${file}`);
  }
  const readme = readFileSync(README_PATH, "utf8");
  assert.ok(readme.includes("docs/architecture.md"), "README.md must link to docs/architecture.md");
  assert.ok(readme.includes("docs/booking-lifecycle.md"), "README.md must link to docs/booking-lifecycle.md");
  assert.ok(readme.includes("docs/money.md"), "README.md must link to docs/money.md");
  assert.ok(readme.includes("docs/contract.md"), "README.md must link to docs/contract.md");
});

test("booking hold Mermaid diagram matches BOOKING_HOLD_STATES and BOOKING_HOLD_TRANSITIONS and marks off-chain states", () => {
  const md = readFileSync(LIFECYCLE_DOC_PATH, "utf8");
  const parsed = parseTaggedStateDiagram(md, "hold-states");

  assert.deepEqual(
    [...parsed.states].sort(),
    [...BOOKING_HOLD_STATES].sort(),
    "Hold diagram states differ from BOOKING_HOLD_STATES in code",
  );
  assert.deepEqual(
    [...parsed.transitions].sort(),
    [...transitionSet(BOOKING_HOLD_TRANSITIONS)].sort(),
    "Hold diagram transitions differ from BOOKING_HOLD_TRANSITIONS in code",
  );

  // Off-chain states must be explicitly called out as off-chain.
  assert.match(md, /off[- ]chain/i);
  for (const offChainState of OFF_CHAIN_HOLD_STATES) {
    assert.ok(
      md.includes(offChainState),
      `Off-chain state "${offChainState}" must be explicitly documented in docs/booking-lifecycle.md`,
    );
  }
});

test("escrow state Mermaid diagram matches ESCROW_STATES in schema.ts and ESCROW_STATE_TRANSITIONS", () => {
  const md = readFileSync(LIFECYCLE_DOC_PATH, "utf8");
  const parsed = parseTaggedStateDiagram(md, "escrow-states");

  // Direct schema assertion: adding a state to ESCROW_STATES in schema.ts fails this test.
  for (const state of ESCROW_STATES) {
    assert.ok(
      parsed.states.has(state),
      `ESCROW_STATES entry "${state}" from backend/src/db/schema.ts is missing from the escrow-states Mermaid diagram`,
    );
  }

  assert.deepEqual(
    [...parsed.states].sort(),
    [...ESCROW_STATE_NODES].sort(),
    "Escrow diagram states differ from ESCROW_STATE_NODES in code",
  );
  assert.deepEqual(
    [...parsed.transitions].sort(),
    [...transitionSet(ESCROW_STATE_TRANSITIONS)].sort(),
    "Escrow diagram transitions differ from ESCROW_STATE_TRANSITIONS in code",
  );
});

test("balance state Mermaid diagram matches BALANCE_STATES in schema.ts and BALANCE_STATE_TRANSITIONS", () => {
  const md = readFileSync(LIFECYCLE_DOC_PATH, "utf8");
  const parsed = parseTaggedStateDiagram(md, "balance-states");

  for (const state of BALANCE_STATES) {
    assert.ok(
      parsed.states.has(state),
      `BALANCE_STATES entry "${state}" from backend/src/db/schema.ts is missing from the balance-states Mermaid diagram`,
    );
  }

  assert.deepEqual(
    [...parsed.states].sort(),
    [...BALANCE_STATE_NODES].sort(),
    "Balance diagram states differ from BALANCE_STATE_NODES in code",
  );
  assert.deepEqual(
    [...parsed.transitions].sort(),
    [...transitionSet(BALANCE_STATE_TRANSITIONS)].sort(),
    "Balance diagram transitions differ from BALANCE_STATE_TRANSITIONS in code",
  );
});

test("docs/booking-lifecycle.md covers all DISPUTE_REASONS and sequence diagrams for both escrow paths", () => {
  const md = readFileSync(LIFECYCLE_DOC_PATH, "utf8");
  for (const reason of DISPUTE_REASONS) {
    assert.ok(md.includes(reason), `DISPUTE_REASONS entry "${reason}" missing from docs/booking-lifecycle.md`);
  }
  const sequenceMatches = md.match(/```mermaid\s+sequenceDiagram/g) ?? [];
  assert.ok(
    sequenceMatches.length >= 4,
    `Expected sequence diagrams for both escrow paths (found ${sequenceMatches.length})`,
  );
  for (const step of ["hold", "lock", "fund", "complete", "approve", "release", "dispute", "resolve"]) {
    assert.ok(
      md.toLowerCase().includes(step),
      `Lifecycle doc must cover sequence step "${step}"`,
    );
  }
});

test("docs/contract.md lists every entry point, error code and event defined in contracts/escrow/src/", () => {
  const contractDoc = readFileSync(CONTRACT_DOC_PATH, "utf8");
  const libRs = readFileSync(join(REPO_ROOT, "contracts/escrow/src/lib.rs"), "utf8");
  const errorRs = readFileSync(join(REPO_ROOT, "contracts/escrow/src/error.rs"), "utf8");
  const eventsRs = readFileSync(join(REPO_ROOT, "contracts/escrow/src/events.rs"), "utf8");

  const entryFns = [...libRs.matchAll(/pub fn ([a-z_0-9]+)\s*\(/g)].map((m) => m[1]!);
  assert.ok(entryFns.length >= 10, "Expected to parse contract entry functions from lib.rs");
  for (const fnName of entryFns) {
    assert.ok(
      contractDoc.includes(`\`${fnName}(`),
      `Contract entry "${fnName}" from contracts/escrow/src/lib.rs is missing from docs/contract.md`,
    );
  }

  const errorVariants = [...errorRs.matchAll(/^\s+([A-Z][A-Za-z0-9]+)\s*=\s*(\d+),/gm)].map((m) => ({
    name: m[1]!,
    code: m[2]!,
  }));
  assert.ok(errorVariants.length >= 10, "Expected to parse Error variants from error.rs");
  for (const { name, code } of errorVariants) {
    assert.ok(
      contractDoc.includes(`\`${name}\``) && contractDoc.includes(`\`${code}\``),
      `Contract error "${name} = ${code}" from contracts/escrow/src/error.rs is missing from docs/contract.md`,
    );
  }

  const eventStructs = [...eventsRs.matchAll(/pub struct ([A-Z][A-Za-z0-9]+)\s*\{/g)].map((m) => m[1]!);
  assert.ok(eventStructs.length >= 8, "Expected to parse contract events from events.rs");
  for (const eventName of eventStructs) {
    assert.ok(
      contractDoc.includes(`\`${eventName}\``),
      `Contract event "${eventName}" from contracts/escrow/src/events.rs is missing from docs/contract.md`,
    );
  }
});

function walkFiles(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry === "dist" || entry === "target" || entry === ".git") {
      continue;
    }
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      walkFiles(full, out);
    } else if (/\.(ts|tsx|js|mjs|rs|md)$/.test(entry)) {
      out.push(full);
    }
  }
  return out;
}

test("removed root summary files are deleted and not referenced in code comments, tests or docs", () => {
  for (const name of REMOVED_ROOT_SUMMARIES) {
    assert.equal(
      existsSync(join(REPO_ROOT, name)),
      false,
      `Root summary file "${name}" should be removed`,
    );
  }

  const selfPath = fileURLToPath(import.meta.url);
  const filesToScan = [
    ...walkFiles(join(REPO_ROOT, "backend/src")),
    ...walkFiles(join(REPO_ROOT, "backend/test")),
    ...walkFiles(join(REPO_ROOT, "frontend/src")),
    ...walkFiles(join(REPO_ROOT, "contracts/escrow/src")),
    ...walkFiles(join(REPO_ROOT, "docs")),
    README_PATH,
  ].filter((p) => p !== selfPath);

  for (const file of filesToScan) {
    const content = readFileSync(file, "utf8");
    for (const removed of REMOVED_ROOT_SUMMARIES) {
      assert.equal(
        content.includes(removed),
        false,
        `Removed root summary "${removed}" is still referenced in ${file}`,
      );
    }
  }
});
