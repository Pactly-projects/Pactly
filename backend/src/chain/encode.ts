/**
 * Encodes contract arguments from the generated spec description, in the
 * order the contract declares them. `client.ts` is the only caller: it
 * names arguments and this module looks up each function's input list so a
 * positional `nativeToScVal` array cannot drift from the Rust signature
 * without the committed bindings (and the drift check) changing too.
 */
import { Address, nativeToScVal, xdr } from "@stellar/stellar-sdk";

import { CONTRACT_FUNCTIONS } from "./generated/escrow-bindings.js";

type GeneratedFunction = (typeof CONTRACT_FUNCTIONS)[number];
type GeneratedType = GeneratedFunction["inputs"][number]["type"] | string | { udt: string } | { bytesN: number };

function functionByName(name: string): GeneratedFunction {
  const found = CONTRACT_FUNCTIONS.find((fn) => fn.name === name);
  if (!found) {
    throw new TypeError(`Generated bindings have no function named "${name}"`);
  }
  return found;
}

function encodeValue(value: unknown, type: GeneratedType): xdr.ScVal {
  if (typeof type === "string") {
    switch (type) {
      case "address":
        return new Address(String(value)).toScVal();
      case "i128":
        return nativeToScVal(value, { type: "i128" });
      case "u64":
        return nativeToScVal(value, { type: "u64" });
      case "bytes":
        return nativeToScVal(value, { type: "bytes" });
      case "u32":
        return nativeToScVal(value, { type: "u32" });
      case "symbol":
        return nativeToScVal(value, { type: "symbol" });
      default:
        throw new TypeError(`Cannot encode generated spec type "${type}"`);
    }
  }
  if ("udt" in type) {
    // `BookingId` is a `BytesN<16>` type alias, so the wasm spec names it as
    // a UDT with no struct entry of its own. Encode it as bytes.
    if (type.udt === "BookingId") {
      return nativeToScVal(value, { type: "bytes" });
    }
    throw new TypeError(`Cannot encode generated UDT "${type.udt}"`);
  }
  if ("bytesN" in type) {
    return nativeToScVal(value, { type: "bytes" });
  }
  throw new TypeError(`Cannot encode generated spec type ${JSON.stringify(type)}`);
}

/** Builds the ScVal argument list for `functionName` from a named argument
 * object. Missing names throw rather than encoding `undefined`. */
export function encodeContractArgs(functionName: string, args: Record<string, unknown>): xdr.ScVal[] {
  const fn = functionByName(functionName);
  return fn.inputs.map((input) => {
    if (!(input.name in args)) {
      throw new TypeError(`Missing argument "${input.name}" for contract function "${functionName}"`);
    }
    return encodeValue(args[input.name], input.type);
  });
}
