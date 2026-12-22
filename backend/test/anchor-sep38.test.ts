/**
 * `anchor/sep38.ts` exercised as a unit: every network stage goes through
 * the injected `Sep38FetchLike` seam, so nothing here ever reaches
 * `tr-mock-anchor.fly.dev`. The fixture payload shapes (`sep38/info`'s
 * `assets` list, `sep38/price`'s `buy_amount`) mirror the real anchor's own
 * responses, recorded manually against `https://tr-mock-anchor.fly.dev`
 * while writing this client -- see the spec's own "you may call the live
 * sandbox to learn its exact response shapes" note. Covers every row of
 * Story 2.2's I/O matrix except the two HTTP-boundary rows (`Bad amount`,
 * `Booking screen`), which `app-quote.test.ts` covers instead.
 */
import "./testConfigEnv.js";
import { test } from "node:test";
import assert from "node:assert/strict";

import { fetchIndicativePrice, requestFirmQuote, resetSep38CacheForTests, type Sep38FetchLike } from "../src/anchor/sep38.js";
import { AmountOutOfRangeError, AnchorQuoteUnavailableError, AnchorQuoteUnsupportedError, FirmQuoteUnsupportedError } from "../src/anchor/errors.js";
import { resetUsdcAssetCacheForTests } from "../src/anchor/usdc.js";

const USDC_ISSUER = "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5";
const SELL_ASSET = `stellar:USDC:${USDC_ISSUER}`;

const REALISTIC_TOML = `
VERSION="2.0.0"
NETWORK_PASSPHRASE="Test SDF Network ; September 2015"
WEB_AUTH_ENDPOINT="https://tr-mock-anchor.fly.dev/auth"
SIGNING_KEY="GDKM7BQVFI7YFRKJZW7VP2QRTGGQBZIVIMSQ3EYKPXKN2ZFOZ6RA6OFY"
ANCHOR_QUOTE_SERVER="https://tr-mock-anchor.fly.dev/sep38"

[[CURRENCIES]]
code="USDC"
issuer="${USDC_ISSUER}"

[[CURRENCIES]]
code="TRY"
display_decimals=2
`;

const SEP38_INFO_BODY = {
  assets: [
    { asset: SELL_ASSET },
    {
      asset: "iso4217:TRY",
      country_codes: ["TUR"],
      sell_delivery_methods: [{ name: "bank_account", description: "Turkish bank transfer" }],
      buy_delivery_methods: [{ name: "bank_account", description: "Turkish bank transfer" }],
    },
  ],
};

interface RouterCalls {
  toml: number;
  info: number;
  price: string[];
}

/** Builds a fetch router over the three URLs this module ever calls, with
 * the price leg's response and status swappable per test. */
function makeRouter(
  priceHandler: (url: URL) => { status: number; body: unknown },
  calls: RouterCalls = { toml: 0, info: 0, price: [] },
): Sep38FetchLike {
  const fetchImpl: Sep38FetchLike = async (url) => {
    if (url.endsWith("/.well-known/stellar.toml")) {
      calls.toml += 1;
      return { ok: true, status: 200, text: async () => REALISTIC_TOML, json: async () => ({}) };
    }
    if (url.endsWith("/sep38/info")) {
      calls.info += 1;
      return { ok: true, status: 200, json: async () => SEP38_INFO_BODY, text: async () => JSON.stringify(SEP38_INFO_BODY) };
    }
    const parsed = new URL(url);
    if (parsed.pathname === "/sep38/price") {
      calls.price.push(url);
      const { status, body } = priceHandler(parsed);
      return { ok: status < 300, status, json: async () => body, text: async () => JSON.stringify(body) };
    }
    throw new Error(`unexpected URL in test: ${url}`);
  };
  return fetchImpl;
}

function resetCaches(): void {
  resetSep38CacheForTests();
  resetUsdcAssetCacheForTests();
}

test("fetchIndicativePrice returns the anchor's indicative price, with the currency read from sep38/info (not hard-coded)", async () => {
  resetCaches();
  const calls: RouterCalls = { toml: 0, info: 0, price: [] };
  const fetchImpl = makeRouter(
    (url) => {
      assert.equal(url.searchParams.get("sell_asset"), SELL_ASSET);
      assert.equal(url.searchParams.get("buy_asset"), "iso4217:TRY");
      assert.equal(url.searchParams.get("sell_amount"), "450.0000000");
      return {
        status: 200,
        body: { total_price: "0.0206010847", price: "0.0204980712", sell_amount: "450.0000000", buy_amount: "21843.51" },
      };
    },
    calls,
  );

  const result = await fetchIndicativePrice({ amount: "4500000000" }, { fetchImpl });

  assert.equal(result.amount, "4500000000");
  assert.equal(result.asset, "USDC");
  assert.deepEqual(result.fiat, { amount: "21843.51", currency: "TRY", decimals: 2 });
  assert.equal(result.spreadApplied, true);
  assert.equal(typeof result.quotedAt, "number");
  assert.equal(calls.price.length, 1);
});

test("a second call for the same pair and (rounded) amount within the cache window is served from cache -- quotedAt unchanged, no second anchor call", async () => {
  resetCaches();
  const calls: RouterCalls = { toml: 0, info: 0, price: [] };
  const fetchImpl = makeRouter(() => ({ status: 200, body: { buy_amount: "21843.51" } }), calls);
  let nowMs = 1_000_000;
  const now = () => nowMs;

  const first = await fetchIndicativePrice({ amount: "4500000000" }, { fetchImpl, now });
  nowMs += 5_000;
  const second = await fetchIndicativePrice({ amount: "4500000000" }, { fetchImpl, now });

  assert.equal(calls.price.length, 1, "the price endpoint is called only once");
  assert.equal(second.quotedAt, first.quotedAt, "the cached quotedAt is unchanged");
  assert.deepEqual(second.fiat, first.fiat);
});

test("a call after the cache window has passed re-fetches from the anchor", async () => {
  resetCaches();
  const calls: RouterCalls = { toml: 0, info: 0, price: [] };
  const fetchImpl = makeRouter(() => ({ status: 200, body: { buy_amount: "21843.51" } }), calls);
  let nowMs = 1_000_000;
  const now = () => nowMs;

  await fetchIndicativePrice({ amount: "4500000000" }, { fetchImpl, now });
  nowMs += 61_000;
  await fetchIndicativePrice({ amount: "4500000000" }, { fetchImpl, now });

  assert.equal(calls.price.length, 2);
});

test("the anchor being unreachable throws AnchorQuoteUnavailableError, naming the domain", async () => {
  resetCaches();
  const fetchImpl: Sep38FetchLike = async () => {
    throw new Error("getaddrinfo ENOTFOUND tr-mock-anchor.fly.dev");
  };

  await assert.rejects(
    () => fetchIndicativePrice({ amount: "4500000000" }, { fetchImpl }),
    (error: unknown) => error instanceof AnchorQuoteUnavailableError && error.message.includes("tr-mock-anchor.fly.dev"),
  );
});

test("a non-200 from the price endpoint throws AnchorQuoteUnavailableError, surfacing the anchor's own reason", async () => {
  resetCaches();
  const calls: RouterCalls = { toml: 0, info: 0, price: [] };
  const fetchImpl = makeRouter(() => ({ status: 503, body: { error: "temporarily unavailable" } }), calls);

  await assert.rejects(
    () => fetchIndicativePrice({ amount: "4500000000" }, { fetchImpl }),
    (error: unknown) => error instanceof AnchorQuoteUnavailableError && /temporarily unavailable/.test(error.message),
  );
});

test("an unsupported pair (sep38/info never advertises the sell asset) throws AnchorQuoteUnsupportedError before any price call", async () => {
  resetCaches();
  const calls: RouterCalls = { toml: 0, info: 0, price: [] };
  const fetchImpl: Sep38FetchLike = async (url) => {
    if (url.endsWith("/.well-known/stellar.toml")) {
      calls.toml += 1;
      return { ok: true, status: 200, text: async () => REALISTIC_TOML, json: async () => ({}) };
    }
    if (url.endsWith("/sep38/info")) {
      calls.info += 1;
      return { ok: true, status: 200, json: async () => ({ assets: [{ asset: "iso4217:TRY" }] }), text: async () => "" };
    }
    calls.price.push(url);
    throw new Error("must not be called");
  };

  await assert.rejects(
    () => fetchIndicativePrice({ amount: "4500000000" }, { fetchImpl }),
    (error: unknown) => error instanceof AnchorQuoteUnsupportedError,
  );
  assert.equal(calls.price.length, 0);
});

test("the anchor's own 'unsupported pair' error from the price endpoint maps to AnchorQuoteUnsupportedError", async () => {
  resetCaches();
  const calls: RouterCalls = { toml: 0, info: 0, price: [] };
  const fetchImpl = makeRouter(
    () => ({ status: 400, body: { error: "unsupported asset pair; supported: iso4217:TRY <-> " + SELL_ASSET } }),
    calls,
  );

  await assert.rejects(
    () => fetchIndicativePrice({ amount: "4500000000" }, { fetchImpl }),
    (error: unknown) => error instanceof AnchorQuoteUnsupportedError,
  );
});

function firmRouter(quoteHandler: (init?: { method?: string; body?: string; headers?: Record<string, string> }) => { status: number; body: unknown }): Sep38FetchLike {
  return async (url, init) => {
    if (url.endsWith("/.well-known/stellar.toml")) {
      return { ok: true, status: 200, text: async () => REALISTIC_TOML, json: async () => ({}) };
    }
    if (url.endsWith("/sep38/info")) {
      return { ok: true, status: 200, json: async () => SEP38_INFO_BODY, text: async () => JSON.stringify(SEP38_INFO_BODY) };
    }
    if (url.endsWith("/sep38/quote")) {
      const { status, body } = quoteHandler(init);
      return { ok: status < 300, status, json: async () => body, text: async () => JSON.stringify(body) };
    }
    throw new Error(`unexpected URL in test: ${url}`);
  };
}

test("requestFirmQuote parses id, price, amounts, fee and expiry", async () => {
  resetCaches();
  const fetchImpl = firmRouter((init) => {
    assert.equal(init?.method, "POST");
    assert.equal(init?.headers?.authorization, "Bearer tok");
    const body = JSON.parse(init?.body ?? "{}") as { buy_amount: string; sell_asset: string; buy_asset: string };
    assert.equal(body.buy_amount, "2.0000000");
    assert.equal(body.sell_asset, "iso4217:TRY");
    assert.equal(body.buy_asset, SELL_ASSET);
    return {
      status: 200,
      body: {
        id: "q-1",
        price: "48.75",
        sell_amount: "97.51",
        buy_amount: "2.0000000",
        expires_at: "2026-01-05T00:01:00Z",
        fee: { total: "0.10", asset: "iso4217:TRY" },
      },
    };
  });
  const quote = await requestFirmQuote({ amount: "20000000" }, { token: "tok", fetchImpl });
  assert.equal(quote.id, "q-1");
  assert.equal(quote.price, "48.75");
  assert.equal(quote.sellAmount, "97.51");
  assert.equal(quote.buyAmount, "2.0000000");
  assert.equal(quote.fee, "0.10");
  assert.equal(quote.feeAsset, "iso4217:TRY");
  assert.equal(quote.expiresAt, Math.floor(Date.parse("2026-01-05T00:01:00Z") / 1000));
});

test("requestFirmQuote keeps a fee charged in the buy asset", async () => {
  resetCaches();
  const fetchImpl = firmRouter(() => ({
    status: 200,
    body: {
      id: "q-buy-fee",
      sell_amount: "97.51",
      buy_amount: "1.9900000",
      expires_at: "2026-01-05T00:01:00Z",
      fee: { total: "0.0100000", asset: SELL_ASSET },
    },
  }));
  const quote = await requestFirmQuote({ amount: "20000000" }, { token: "tok", fetchImpl });
  assert.equal(quote.fee, "0.0100000");
  assert.equal(quote.feeAsset, SELL_ASSET);
});

test("requestFirmQuote accepts a response that omits optional price and fee", async () => {
  resetCaches();
  const fetchImpl = firmRouter(() => ({
    status: 200,
    body: { id: "q-2", sell_amount: "97.51", buy_amount: "2.0000000", expires_at: "2026-01-05T00:01:00Z" },
  }));
  const quote = await requestFirmQuote({ amount: "20000000" }, { token: "tok", fetchImpl });
  assert.equal(quote.id, "q-2");
  assert.equal(quote.fee, undefined);
  assert.equal(quote.price, undefined);
});

test("requestFirmQuote maps a missing quote endpoint to FirmQuoteUnsupportedError", async () => {
  resetCaches();
  const fetchImpl = firmRouter(() => ({ status: 404, body: { error: "not found" } }));
  await assert.rejects(
    () => requestFirmQuote({ amount: "20000000" }, { token: "tok", fetchImpl }),
    (error: unknown) => error instanceof FirmQuoteUnsupportedError,
  );
});

test("requestFirmQuote maps an amount outside the anchor limits", async () => {
  resetCaches();
  const fetchImpl = firmRouter(() => ({ status: 400, body: { error: "amount outside limits" } }));
  await assert.rejects(
    () => requestFirmQuote({ amount: "20000000" }, { token: "tok", fetchImpl }),
    (error: unknown) => error instanceof AmountOutOfRangeError,
  );
});

test("requestFirmQuote rejects a response missing the quote id", async () => {
  resetCaches();
  const fetchImpl = firmRouter(() => ({
    status: 200,
    body: { sell_amount: "97.51", buy_amount: "2.0000000", expires_at: "2026-01-05T00:01:00Z" },
  }));
  await assert.rejects(
    () => requestFirmQuote({ amount: "20000000" }, { token: "tok", fetchImpl }),
    (error: unknown) => error instanceof AnchorQuoteUnavailableError,
  );
});
