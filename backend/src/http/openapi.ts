import { readFileSync } from "node:fs";
import type { MiddlewareHandler } from "hono";
import { matchedRoutes } from "hono/route";
import { Ajv2020, type AnySchemaObject, type ValidateFunction } from "ajv/dist/2020.js";

type ResponseEntry = { content: Record<string, { schema: AnySchemaObject }> };
type OpenApi = {
  paths: Record<string, Record<string, { responses: Record<string, ResponseEntry> }>>;
  components: Record<string, unknown>;
};

export const readOpenApi = () => readFileSync(new URL("../../../docs/openapi.json", import.meta.url), "utf8");

export function validateApiResponses(): MiddlewareHandler {
  const spec = JSON.parse(readOpenApi()) as OpenApi;
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  const validators = new Map<string, ValidateFunction>();
  return async (c, next) => {
    await next();
    if (!c.res.ok) return;
    const route = matchedRoutes(c).findLast((entry) => entry.method === c.req.method && (
      spec.paths[entry.path.replace(/:(\w+)/g, "{$1}")]?.[c.req.method.toLowerCase()]
    ));
    if (!route) return;

    const template = route.path.replace(/:(\w+)/g, "{$1}");
    const method = c.req.method.toLowerCase();
    const media = c.res.headers.get("content-type")?.split(";")[0] ?? "";
    const operation = spec.paths[template]?.[method];
    const schema = operation?.responses?.[String(c.res.status)]?.content[media]?.schema;
    const key = `${method} ${template} ${c.res.status} ${media}`;
    if (!schema) throw new Error(`Unspecified API success response: ${key}`);

    const validate = validators.get(key) ?? ajv.compile({ ...schema, components: spec.components });
    validators.set(key, validate);
    const response = c.res.clone();
    const body: unknown = media === "application/json" ? await response.json() : await response.text();
    if (!validate(body)) throw new Error(`Invalid API success response: ${key}`);
  };
}
