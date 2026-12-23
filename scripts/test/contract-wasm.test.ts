import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

import { checkReproducible, checkSize, GateError, parseBudget, remapFlags } from "../src/contract-wasm.js";

const budget = { budgetBytes: 1000, toleranceBytes: 50, reason: "test" };

test("a size up to the budget plus its tolerance passes, one byte more fails", () => {
  checkSize(10, budget);
  checkSize(1050, budget);
  assert.throws(() => checkSize(1051, budget), (error: Error) => {
    assert.ok(error instanceof GateError);
    assert.match(error.message, /1051 bytes, 1 over the limit of 1050/);
    assert.match(error.message, /wasm-budget\.json/);
    return true;
  });
});

test("two different digests are reported with both values", () => {
  checkReproducible("aa", "aa");
  assert.throws(() => checkReproducible("aa", "bb"), /aa and bb/);
});

test("a budget without whole numbers or a one-line reason is refused", () => {
  assert.deepEqual(parseBudget(JSON.stringify(budget)), budget);
  const bad = [
    "{",
    "null",
    "{}",
    JSON.stringify({ ...budget, budgetBytes: 0 }),
    JSON.stringify({ ...budget, budgetBytes: "1000" }),
    JSON.stringify({ ...budget, toleranceBytes: -1 }),
    JSON.stringify({ ...budget, reason: " " }),
    JSON.stringify({ ...budget, reason: "two\nlines" }),
  ];
  for (const text of bad) assert.throws(() => parseBudget(text), GateError, text);
});

test("the checked-in budget is valid", () => {
  parseBudget(readFileSync(new URL("../../contracts/escrow/wasm-budget.json", import.meta.url), "utf8"));
});

test("paths with spaces stay one compiler flag each", () => {
  assert.deepEqual(remapFlags("/a b/escrow", "/home/c d/.cargo").split("\x1f"), [
    "--remap-path-prefix=/a b/escrow=/contract",
    "--remap-path-prefix=/home/c d/.cargo=/cargo",
  ]);
});
