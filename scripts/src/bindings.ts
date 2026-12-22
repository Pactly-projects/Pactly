/**
 * Generates a TypeScript description of the escrow contract from the wasm's
 * embedded spec (`contractspecv0`). The backend encodes contract arguments,
 * error codes and event names from the committed output, so a contract
 * change that is not regenerated fails the drift check instead of silently
 * sending the wrong arguments.
 *
 * Parsing is pure: given wasm bytes (or an already-decoded spec), nothing
 * here touches the network.
 */
import { createHash } from "node:crypto";
import { contract } from "@stellar/stellar-sdk";

export type SpecType =
  | "val"
  | "bool"
  | "void"
  | "error"
  | "u32"
  | "i32"
  | "u64"
  | "i64"
  | "timepoint"
  | "duration"
  | "u128"
  | "i128"
  | "u256"
  | "i256"
  | "bytes"
  | "string"
  | "symbol"
  | "address"
  | "muxedAddress"
  | { bytesN: number }
  | { option: SpecType }
  | { result: { ok: SpecType; error: SpecType } }
  | { vec: SpecType }
  | { map: { key: SpecType; value: SpecType } }
  | { tuple: SpecType[] }
  | { udt: string };

export interface SpecFunctionInput {
  name: string;
  type: SpecType;
}

export interface SpecFunction {
  name: string;
  inputs: SpecFunctionInput[];
  outputs: SpecType[];
}

export interface SpecStructField {
  name: string;
  type: SpecType;
}

export interface SpecStruct {
  name: string;
  fields: SpecStructField[];
}

export interface SpecEnumCase {
  name: string;
  value: number;
}

export interface SpecEnum {
  name: string;
  cases: SpecEnumCase[];
}

export interface SpecErrorCase {
  name: string;
  value: number;
}

export interface SpecEventParam {
  name: string;
  type: SpecType;
  location: string;
}

export interface SpecEvent {
  /** Rust type name, e.g. `Locked`. */
  name: string;
  /** Wire topic name, e.g. `locked`. */
  topic: string;
  prefixTopics: string[];
  params: SpecEventParam[];
  dataFormat: string;
}

export interface ContractDescription {
  functions: SpecFunction[];
  structs: SpecStruct[];
  enums: SpecEnum[];
  unions: { name: string }[];
  errors: SpecErrorCase[];
  events: SpecEvent[];
}

export interface SpecLike {
  funcs(): Array<{ name: string; inputs: Array<{ name: string; type: unknown }>; outputs: unknown[] }>;
  errorCases(): Array<{ name: string; value: number }>;
  events(): Array<{
    name: string;
    prefix_topics?: string[];
    prefixTopics?: string[];
    params: Array<{ name: string; type: unknown; location: string }>;
    data_format?: string;
    dataFormat?: string;
  }>;
  entries: unknown[];
}

/** SHA-256 of the wasm bytes, lowercase hex. */
export function wasmSha256(wasm: Uint8Array): string {
  return createHash("sha256").update(wasm).digest("hex");
}

/** Reads the wasm's embedded spec and returns a JSON-serialisable description. */
export function describeWasm(wasm: Uint8Array): ContractDescription {
  return describeSpec(contract.Spec.fromWasm(wasm) as unknown as SpecLike);
}

/** Turns a decoded contract spec into the description the generated file stores.
 * Live SDK objects (XDR classes) are coerced through JSON so this also accepts
 * the plain fixture objects the generator tests build by hand. */
export function describeSpec(spec: SpecLike): ContractDescription {
  const functions = spec.funcs().map((fn) => {
    const plain = asPlain(fn) as {
      name: unknown;
      inputs: Array<{ name: unknown; type: unknown }>;
      outputs: unknown[];
    };
    return {
      name: asString(plain.name),
      inputs: plain.inputs.map((input) => ({ name: asString(input.name), type: normalizeType(input.type) })),
      outputs: plain.outputs.map((output) => normalizeType(output)),
    };
  });

  const structs: SpecStruct[] = [];
  const enums: SpecEnum[] = [];
  const unions: { name: string }[] = [];
  for (const entry of spec.entries) {
    const record = asPlain(entry) as Record<string, unknown>;
    const struct = (record.udt_struct_v0 ?? record.udtStructV0) as
      | { name: unknown; fields: Array<{ name: unknown; type: unknown }> }
      | undefined;
    if (struct) {
      structs.push({
        name: asString(struct.name),
        fields: struct.fields.map((field) => ({ name: asString(field.name), type: normalizeType(field.type) })),
      });
      continue;
    }
    const enm = (record.udt_enum_v0 ?? record.udtEnumV0) as
      | { name: unknown; cases: Array<{ name: unknown; value: number }> }
      | undefined;
    if (enm) {
      enums.push({
        name: asString(enm.name),
        cases: enm.cases.map((item) => ({ name: asString(item.name), value: item.value })),
      });
      continue;
    }
    const union = (record.udt_union_v0 ?? record.udtUnionV0) as { name: unknown } | undefined;
    if (union) {
      unions.push({ name: asString(union.name) });
    }
  }

  const errors = spec.errorCases().map((item) => {
    const plain = asPlain(item) as { name: unknown; value: number };
    return { name: asString(plain.name), value: plain.value };
  });
  const events = spec.events().map((event) => {
    const plain = asPlain(event) as {
      name: unknown;
      prefix_topics?: unknown[];
      prefixTopics?: unknown[];
      params: Array<{ name: unknown; type: unknown; location: unknown }>;
      data_format?: unknown;
      dataFormat?: unknown;
    };
    const prefixTopics = (plain.prefix_topics ?? plain.prefixTopics ?? []).map((topic) => asString(topic));
    return {
      name: asString(plain.name),
      topic: prefixTopics[0] ?? asString(plain.name),
      prefixTopics,
      params: plain.params.map((param) => ({
        name: asString(param.name),
        type: normalizeType(param.type),
        location: asString(param.location),
      })),
      dataFormat: asString(plain.data_format ?? plain.dataFormat ?? ""),
    };
  });

  return { functions, structs, enums, unions, errors, events };
}

function asPlain(value: unknown): unknown {
  return JSON.parse(JSON.stringify(value));
}

function asString(value: unknown): string {
  if (typeof value === "string") return value;
  if (value === undefined || value === null) return "";
  return String(value);
}

/** Renders the committed TypeScript module, including the wasm hash header. */
export function renderBindings(description: ContractDescription, hash: string): string {
  const errorNames = description.errors.map((item) => item.name);
  const eventTopics = description.events.map((event) => event.topic);
  const lines = [
    "/**",
    " * Generated from the escrow contract wasm spec. Do not edit by hand.",
    ` * wasm-sha256: ${hash}`,
    " * Regenerate with `npm run contracts:bindings`.",
    " */",
    "",
    `export const WASM_SHA256 = ${JSON.stringify(hash)};`,
    "",
    `export const CONTRACT_FUNCTIONS = ${stableStringify(description.functions)} as const;`,
    "",
    `export const CONTRACT_STRUCTS = ${stableStringify(description.structs)} as const;`,
    "",
    `export const CONTRACT_ENUMS = ${stableStringify(description.enums)} as const;`,
    "",
    `export const CONTRACT_UNIONS = ${stableStringify(description.unions)} as const;`,
    "",
    `export const CONTRACT_ERRORS = ${stableStringify(description.errors)} as const;`,
    "",
    `export const CONTRACT_EVENTS = ${stableStringify(description.events)} as const;`,
    "",
    `export const CONTRACT_ERROR_NAMES = ${stableStringify(errorNames)} as const;`,
    "",
    `export const CONTRACT_EVENT_TOPICS = ${stableStringify(eventTopics)} as const;`,
    "",
  ];
  return lines.join("\n");
}

/** Normalises CRLF so a checkout on Windows does not fail the drift check. */
export function normalizeNewlines(text: string): string {
  return text.replace(/\r\n/g, "\n");
}

function normalizeType(type: unknown): SpecType {
  if (typeof type === "string") {
    return type as SpecType;
  }
  type = asPlain(type);
  if (!type || typeof type !== "object") {
    throw new Error(`Unsupported spec type: ${String(type)}`);
  }
  if (typeof type === "string") {
    return type as SpecType;
  }
  const record = type as Record<string, unknown>;
  if ("udt" in record) {
    const udt = record.udt as { name: unknown };
    return { udt: asString(udt.name) };
  }
  if ("bytes_n" in record || "bytesN" in record) {
    const bytesN = (record.bytes_n ?? record.bytesN) as { n: number };
    return { bytesN: bytesN.n };
  }
  if ("option" in record) {
    const option = record.option as { value_type?: unknown; valueType?: unknown };
    return { option: normalizeType(option.value_type ?? option.valueType) };
  }
  if ("vec" in record) {
    const vec = record.vec as { element_type?: unknown; elementType?: unknown };
    return { vec: normalizeType(vec.element_type ?? vec.elementType) };
  }
  if ("result" in record) {
    const result = record.result as {
      ok_type?: unknown;
      okType?: unknown;
      error_type?: unknown;
      errorType?: unknown;
    };
    return {
      result: {
        ok: normalizeType(result.ok_type ?? result.okType),
        error: normalizeType(result.error_type ?? result.errorType),
      },
    };
  }
  if ("map" in record) {
    const map = record.map as {
      key_type?: unknown;
      keyType?: unknown;
      value_type?: unknown;
      valueType?: unknown;
    };
    return {
      map: {
        key: normalizeType(map.key_type ?? map.keyType),
        value: normalizeType(map.value_type ?? map.valueType),
      },
    };
  }
  if ("tuple" in record) {
    const tuple = record.tuple as { element_types?: unknown[]; elementTypes?: unknown[] };
    return { tuple: (tuple.element_types ?? tuple.elementTypes ?? []).map((item) => normalizeType(item)) };
  }
  throw new Error(`Unsupported spec type object: ${JSON.stringify(type)}`);
}

function stableStringify(value: unknown): string {
  return JSON.stringify(value, null, 2);
}
