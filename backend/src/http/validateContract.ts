import { Ajv, type ValidateFunction } from "ajv";
import type { MiddlewareHandler } from "hono";
import { requestSchemas } from "./requestSchemas.js";

const ajv = new Ajv({ allErrors: true, strict: true, allowUnionTypes: true });
const validators = new Map<string, ValidateFunction>();

export function validateBody(route: string): MiddlewareHandler {
  const contract = requestSchemas[route];
  if (!contract) throw new Error(`No request schema for ${route}`);
  const validate = validators.get(route) ?? ajv.compile(contract.schema);
  validators.set(route, validate);

  return async (c, next) => {
    const raw = await c.req.text();
    if (raw === "" && !contract.required) return next();

    let value: unknown;
    try {
      value = JSON.parse(raw);
    } catch {
      return c.json({
        code: contract.code,
        message: "The request body must be valid JSON.",
        details: { body: "Provide a JSON object." },
      }, 400);
    }

    if (!validate(value)) {
      const details: Record<string, string> = Object.create(null);
      for (const error of validate.errors ?? []) {
        const path = error.instancePath.split("/").slice(1).map((segment) =>
          segment.replace(/~1/g, "/").replace(/~0/g, "~"));
        if (error.keyword === "required") path.push(String(error.params.missingProperty));
        details[path.join(".") || "body"] ??= error.message ?? "Is invalid.";
      }
      return c.json({ code: contract.code, message: "Check the request fields.", details }, 400);
    }

    return next();
  };
}
