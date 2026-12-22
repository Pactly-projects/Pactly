/**
 * The bindings generator's parsing of a small fixture spec -- no wasm build
 * and no network. The fixture is a decoded spec object shaped the way
 * `@stellar/stellar-sdk`'s `Spec` exposes one.
 */
import { test } from "node:test";
import assert from "node:assert/strict";

import { describeSpec, normalizeNewlines, renderBindings, type SpecLike } from "../src/bindings.js";

function fixtureSpec(overrides: Partial<SpecLike> = {}): SpecLike {
  return {
    funcs: () => [
      {
        name: "create_booking",
        inputs: [
          { name: "booking_id", type: { udt: { name: "BookingId" } } },
          { name: "professional", type: "address" },
          { name: "client", type: "address" },
        ],
        outputs: [{ result: { ok_type: "void", error_type: "error" } }],
      },
    ],
    errorCases: () => [
      { name: "AlreadyInitialized", value: 1 },
      { name: "BookingNotFound", value: 4 },
    ],
    events: () => [
      {
        name: "Locked",
        prefix_topics: ["locked"],
        params: [
          { name: "booking_id", type: { udt: { name: "BookingId" } }, location: "topic_list" },
          { name: "amount", type: "i128", location: "data" },
        ],
        data_format: "single_value",
      },
    ],
    entries: [
      {
        udt_struct_v0: {
          name: "Booking",
          fields: [
            { name: "professional", type: "address" },
            { name: "amount", type: "i128" },
          ],
        },
      },
      {
        udt_enum_v0: {
          name: "BookingState",
          cases: [
            { name: "Locked", value: 0 },
            { name: "Released", value: 1 },
          ],
        },
      },
    ],
    ...overrides,
  };
}

test("describeSpec records function argument order, error codes and event topics from a fixture spec", () => {
  const description = describeSpec(fixtureSpec());
  assert.deepEqual(
    description.functions[0]?.inputs.map((input) => input.name),
    ["booking_id", "professional", "client"],
  );
  assert.deepEqual(description.errors, [
    { name: "AlreadyInitialized", value: 1 },
    { name: "BookingNotFound", value: 4 },
  ]);
  assert.equal(description.events[0]?.topic, "locked");
  assert.equal(description.structs[0]?.name, "Booking");
  assert.equal(description.enums[0]?.cases[1]?.name, "Released");
});

test("describeSpec notices a reordered argument list", () => {
  const original = describeSpec(fixtureSpec());
  const reordered = describeSpec(
    fixtureSpec({
      funcs: () => [
        {
          name: "create_booking",
          inputs: [
            { name: "professional", type: "address" },
            { name: "booking_id", type: { udt: { name: "BookingId" } } },
            { name: "client", type: "address" },
          ],
          outputs: [{ result: { ok_type: "void", error_type: "error" } }],
        },
      ],
    }),
  );
  assert.notDeepEqual(
    original.functions[0]?.inputs.map((input) => input.name),
    reordered.functions[0]?.inputs.map((input) => input.name),
  );
});

test("describeSpec notices a removed error variant", () => {
  const description = describeSpec(
    fixtureSpec({
      errorCases: () => [{ name: "AlreadyInitialized", value: 1 }],
    }),
  );
  assert.equal(
    description.errors.some((item) => item.name === "BookingNotFound"),
    false,
  );
});

test("renderBindings writes a wasm hash header and normalizeNewlines ignores CRLF", () => {
  const rendered = renderBindings(describeSpec(fixtureSpec()), "abc123");
  assert.match(rendered, /wasm-sha256: abc123/);
  assert.equal(normalizeNewlines(rendered.replace(/\n/g, "\r\n")), rendered);
});
