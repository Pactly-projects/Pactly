import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import openapiTS, { astToString } from "openapi-typescript";
import ts from "typescript";
import { requestSchemas } from "../src/http/requestSchemas.js";

type Schema = Record<string, unknown>;
type Operation = {
  operationId: string;
  parameters?: object[];
  security?: object[];
  requestBody?: object;
  responses: Record<string, { description: string; content: Record<string, { schema: Schema }> }>;
};

const root = new URL("../../", import.meta.url);
const fromRoot = (path: string) => fileURLToPath(new URL(path, root));
const appFile = fromRoot("backend/src/app.ts");
const tsconfig = ts.readConfigFile(fromRoot("backend/tsconfig.json"), ts.sys.readFile);
const config = ts.parseJsonConfigFileContent(tsconfig.config, ts.sys, fromRoot("backend"));
const program = ts.createProgram([appFile], config.options);
const checker = program.getTypeChecker();
const source = program.getSourceFile(appFile)!;
const components: Record<string, Schema> = {};
const typeNames = new Map<ts.Type, string>();
const routes = new Set<string>();
const paths: Record<string, Record<string, Operation>> = {};

const F = ts.TypeFlags;
const properties = (shape: Schema) => shape.properties as Record<string, Schema> | undefined;
const isIntegerAmount = (name: string) => /^(?:amount|\w+Amount|(?:max|min)Price)$/.test(name.split(".").at(-1) ?? "") && !name.includes("fiat.");

function unique(shapes: Schema[]): Schema[] {
  return [...new Map(shapes.map((shape) => [JSON.stringify(shape), shape])).values()];
}

function union(shapes: Schema[]): Schema {
  const variants = unique(shapes);
  return variants.length === 1 ? variants[0]! : { anyOf: variants };
}

function typeSchema(type: ts.Type, name = "", expand = false): Schema {
  if (type.flags & (F.Any | F.Unknown | F.Never | F.TypeParameter)) return {};
  if (type.flags & F.StringLiteral) return { type: "string", const: (type as ts.StringLiteralType).value };
  if (type.flags & F.NumberLiteral) return { type: "number", const: (type as ts.NumberLiteralType).value };
  if (type.flags & F.BooleanLiteral) return { type: "boolean", const: checker.typeToString(type) === "true" };
  if (type.flags & F.Boolean) return { type: "boolean" };
  if (type.flags & (F.Undefined | F.Null | F.Void)) return { type: "null" };
  if (type.flags & (F.String | F.TemplateLiteral)) {
    return { type: "string", ...(isIntegerAmount(name) ? { pattern: "^[0-9]+$" } : {}) };
  }
  if (type.flags & F.Number) return { type: "number" };
  if (type.flags & F.BigIntLike) return { type: "string" };

  if (!expand) {
    const original = type.aliasSymbol ?? type.getSymbol();
    const label = original?.getName();
    const declaration = original?.declarations?.[0];
    if (label && /^[A-Z][a-zA-Z0-9_]+$/.test(label)
        && declaration?.getSourceFile().fileName.startsWith(fromRoot("backend/src/"))
        && !type.aliasTypeArguments?.length && !checker.isArrayType(type)) {
      if (!typeNames.has(type)) {
        let component = label;
        for (let index = 2; Object.hasOwn(components, component); index++) component = `${label}${index}`;
        typeNames.set(type, component);
        components[component] = {};
        components[component] = typeSchema(type, name, true);
      }
      return { $ref: `#/components/schemas/${typeNames.get(type)}` };
    }
  }

  if (type.isUnion()) {
    const alternatives = type.types.filter((member) => !(member.flags & (F.Undefined | F.Never)));
    if (alternatives.length === 2 && alternatives.every((member) => member.flags & F.BooleanLiteral)) {
      return { type: "boolean" };
    }
    return alternatives.length ? union(alternatives.map((member) => typeSchema(member, name))) : {};
  }
  if (checker.isTupleType(type)) {
    const members = checker.getTypeArguments(type as ts.TypeReference);
    return { type: "array", minItems: members.length, maxItems: members.length,
      prefixItems: members.map((member) => typeSchema(member)) };
  }
  if (checker.isArrayType(type)) {
    const [element] = checker.getTypeArguments(type as ts.TypeReference);
    return { type: "array", items: element ? typeSchema(element) : {} };
  }

  const fields: Record<string, Schema> = {};
  const required: string[] = [];
  for (const field of type.getProperties()) {
    const value = checker.getTypeOfSymbol(field);
    if (value.getCallSignatures().length || value.flags & (F.Undefined | F.Never)) continue;
    const label = field.getName();
    fields[label] = typeSchema(value, name ? `${name}.${label}` : label);
    if (!(field.flags & ts.SymbolFlags.Optional)
        && !(value.isUnion() && value.types.some((member) => member.flags & F.Undefined))) required.push(label);
  }
  const index = checker.getIndexTypeOfType(type, ts.IndexKind.String);
  return {
    type: "object",
    ...(Object.keys(fields).length ? { properties: fields } : {}),
    ...(required.length ? { required } : {}),
    ...(index ? { additionalProperties: typeSchema(index) } : {}),
  };
}

function schemaOf(node: ts.Expression): Schema {
  if (ts.isObjectLiteralExpression(node)) {
    const structure = typeSchema(checker.getTypeAtLocation(node));
    for (const property of node.properties) {
      if (!ts.isPropertyAssignment(property)) continue;
      const name = property.name.getText().replace(/^["']|["']$/g, "");
      const value = property.initializer;
      if (name === "code" || name === "ok" || name === "success" || name === "status") {
        if (ts.isStringLiteralLike(value)) properties(structure)![name] = { type: "string", const: value.text };
        else if (name === "status") properties(structure)![name] = typeSchema(checker.getTypeAtLocation(value));
        if (value.kind === ts.SyntaxKind.TrueKeyword || value.kind === ts.SyntaxKind.FalseKeyword) {
          properties(structure)![name] = { type: "boolean", const: value.kind === ts.SyntaxKind.TrueKeyword };
        }
      }
    }
    return structure;
  }
  return typeSchema(checker.getTypeAtLocation(node));
}

function statusCodes(node?: ts.Expression): string[] {
  if (!node) return ["200"];
  if (ts.isNumericLiteral(node)) return [node.text];
  const type = checker.getTypeAtLocation(node);
  const members = type.isUnion() ? type.types : [type];
  const codes = members.filter((value) => value.isNumberLiteral()).map((value) => String(value.value));
  return codes.length === members.length ? codes : ["default"];
}

function walk(node: ts.Node, visit: (child: ts.Node) => void) {
  visit(node);
  ts.forEachChild(node, (child) => walk(child, visit));
}

function errorShape(...codes: string[]): Schema {
  return { type: "object", required: ["code", "message"], properties: {
    code: codes.length ? { type: "string", enum: codes } : { type: "string" },
    message: { type: "string" },
    details: { type: "object", additionalProperties: { type: "string" } },
  } };
}

const queryOverrides: Record<string, string[]> = {
  "GET /providers": ["q", "format", "minPrice", "maxPrice", "maxDepositBps", "when", "sort"],
};
const verbs = new Set(["get", "post", "put", "patch", "delete"]);

walk(source, (route) => {
  if (!ts.isCallExpression(route) || !ts.isPropertyAccessExpression(route.expression)
      || route.expression.expression.getText() !== "app") return;
  const method = route.expression.name.text;
  const [path, ...handlers] = route.arguments;
  if (!verbs.has(method) || !path || !ts.isStringLiteral(path)) return;
  const key = `${method.toUpperCase()} ${path.text}`;
  const handler = handlers.at(-1);
  if (!handler || !ts.isArrowFunction(handler)) throw new Error(`Expected inline handler: ${key}`);
  if (routes.has(key)) throw new Error(`Duplicate route registration: ${key}`);
  routes.add(key);
  const request = requestSchemas[key];
  const context = handler.parameters[0]?.name.getText();
  const auth = handlers.some((node) => node.getText() === "requirePactlyAuth");
  const admin = handlers.some((node) => node.getText() === "requireAdmin");
  const fresh = handlers.some((node) => node.getText() === "requireFreshAssertion");
  const responseGroups = new Map<string, { media: string; shapes: Schema[] }>();
  const query = new Set<string>(queryOverrides[key]);
  const repeatable = new Set(key === "GET /providers" ? ["format"] : []);

  function response(status: string, schema: Schema, media = "application/json") {
    const group = responseGroups.get(status) ?? { media, shapes: [] };
    if (group.media !== media) throw new Error(`Different media for ${key} response ${status}`);
    group.shapes.push(schema);
    responseGroups.set(status, group);
  }

  let parsesBody = false;
  walk(handler, (node) => {
    if (ts.isNewExpression(node) && node.expression.getText() === "Response") {
      const media = node.getText().match(/"content-type":\s*"([^";]+)[^"]*"/i)?.[1];
      if (!media) throw new Error(`Document response media for ${key}`);
      response("200", { type: "string" }, media);
    }
    if (!ts.isCallExpression(node)) return;
    const callee = node.expression.getText();
    const [body, status] = node.arguments;
    if (callee === `${context}.req.json`) parsesBody = true;
    if (body && ts.isStringLiteral(body)) {
      if (callee === `${context}.req.query` || callee === `${context}.req.queries`) query.add(body.text);
      if (callee === `${context}.req.queries`) repeatable.add(body.text);
    }
    if (!body) return;
    if (callee === `${context}.body`) {
      const media = node.getText().match(/"content-type":\s*"([^";]+)[^"]*"/i)?.[1];
      if (!media) throw new Error(`Document response media for ${key}`);
      for (const code of statusCodes(status)) response(code, { type: "string" }, media);
    }
    if (callee === `${context}.json`) {
      for (const code of statusCodes(status)) response(code, schemaOf(body));
    }
  });
  if (parsesBody !== Boolean(request)) throw new Error(`Request schema coverage differs for ${key}`);
  if (request && !handlers.some((middleware) => middleware.getText() === `validateBody("${key}")`)) {
    throw new Error(`Missing validation middleware for ${key}`);
  }
  if (!responseGroups.size) throw new Error(`No documented responses for ${key}`);
  if (request) response("400", errorShape(request.code));
  if (auth) response("401", errorShape("unauthorized", "session_expired"));
  if (admin) response("404", errorShape("NOT_ADMIN"));
  if (fresh) response("403", errorShape("ASSERTION_REQUIRED", "ASSERTION_STALE"));
  if (path.text.startsWith("/bookings/") || path.text === "/me/bookings"
      || (method === "get" && ["/categories", "/providers", "/providers/:id"].includes(path.text))) {
    response("429", errorShape("RATE_LIMITED"));
  }
  response("500", errorShape("internal_error"));

  const operationId = `${method}${path.text.split("/").filter(Boolean)
    .map((part) => part.replace(/^:/, "by-").replace(/(?:^|-)(\w)/g, (_, char: string) => char.toUpperCase()))
    .join("")}`;
  const template = path.text.replace(/:(\w+)/g, "{$1}");
  paths[template] ??= {};
  paths[template][method] = {
    operationId,
    ...(auth ? { security: [{ bearerAuth: [] }] } : {}),
    ...(request ? { requestBody: { required: request.required,
      content: { "application/json": { schema: request.schema } } } } : {}),
    parameters: [
      ...Array.from(path.text.matchAll(/:(\w+)/g), ([, name]) =>
        ({ name, in: "path", required: true, schema: { type: "string", minLength: 1 } })),
      ...(fresh ? [{ name: "x-pactly-assertion", in: "header", required: true, schema: { type: "string" } }] : []),
      ...Array.from(query, (name) => ({ name, in: "query", required: key === "GET /quote" && name === "amount",
        schema: repeatable.has(name) ? { type: "array", items: { type: "string" } }
          : { type: "string", ...(isIntegerAmount(name) ? { pattern: "^[0-9]+$" } : {}) } })),
    ],
    responses: Object.fromEntries([...responseGroups.entries()].map(([status, { media, shapes }]) => [
      status, {
        description: status.startsWith("2") ? "Successful response" : "Pactly API error",
        content: { [media]: { schema: union(shapes) } },
      },
    ])),
  };
});

for (const route of Object.keys(requestSchemas)) {
  if (!routes.has(route)) throw new Error(`Request schema covers an unregistered route: ${route}`);
}

const document = {
  openapi: "3.1.1",
  info: {
    title: "Pactly HTTP API",
    version: "0.1.0",
    description: "JSON requests accept unknown properties. Domain rules still apply to known fields.",
  },
  paths,
  components: { schemas: components, securitySchemes: { bearerAuth: { type: "http", scheme: "bearer" } } },
};
const json = JSON.stringify(document, null, 2) + "\n";
const frontendTypes = astToString(await openapiTS(JSON.parse(json)));
const files = [["docs/openapi.json", json], ["frontend/src/api/openapi.generated.ts", frontendTypes]];

for (const [path, contents] of files) {
  if (!path || contents === undefined) continue;
  if (process.argv.includes("--check")) {
    if (readFileSync(fromRoot(path), "utf8") !== contents) throw new Error(`${path} is stale. Run npm run openapi -w backend.`);
  } else {
    writeFileSync(fromRoot(path), contents);
  }
}
console.log(`OpenAPI covers ${routes.size} registered routes.`);
