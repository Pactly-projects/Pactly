import assert from "node:assert/strict";
import { test } from "node:test";

import { isProductionBuild, setWalletAdapterForTests } from "../src/wallet/index.js";

test("the wallet test seam is refused in a production build", () => {
  assert.equal(isProductionBuild({ PROD: true }), true);
  assert.throws(() => setWalletAdapterForTests(undefined, { PROD: true }), /not available in a production build/);
});

test("the wallet test seam works outside a production build", () => {
  assert.equal(isProductionBuild(undefined), false);
  assert.equal(isProductionBuild({ PROD: false }), false);
  assert.doesNotThrow(() => setWalletAdapterForTests(undefined));
  assert.doesNotThrow(() => setWalletAdapterForTests(undefined, { PROD: false }));
});
