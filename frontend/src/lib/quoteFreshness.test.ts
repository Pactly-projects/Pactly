import assert from "node:assert/strict";
import { test } from "node:test";

import { formatQuoteExpiry } from "./quoteFreshness.js";

const NOW = 1_767_571_200_000;

test("formatQuoteExpiry says the figure has expired once its time has passed", () => {
  assert.equal(formatQuoteExpiry(Math.floor(NOW / 1000), NOW), "This figure has expired");
});

test("formatQuoteExpiry counts the remaining seconds under a minute", () => {
  assert.equal(formatQuoteExpiry(Math.floor(NOW / 1000) + 20, NOW), "This figure expires in 20 seconds");
});

test("formatQuoteExpiry rounds a longer remainder up to whole minutes", () => {
  assert.equal(formatQuoteExpiry(Math.floor(NOW / 1000) + 90, NOW), "This figure expires in 2 minutes");
});
