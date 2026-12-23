import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const document = JSON.parse(readFileSync(new URL("../../docs/openapi.json", import.meta.url), "utf8"));
const source = new URL("../src/", import.meta.url);
const helpers: Record<string, string> = {
  apiGet: "get", apiDownload: "get", apiPost: "post", apiPut: "put",
  apiDelete: "delete", apiPatch: "patch",
};

function pathsIn(expression: ts.Expression): string[] {
  if (ts.isStringLiteralLike(expression)) return [expression.text];
  if (ts.isTemplateExpression(expression)) {
    return [expression.head.text + expression.templateSpans.map(({ literal }) => "{}" + literal.text).join("")];
  }
  if (ts.isConditionalExpression(expression)) {
    return [...pathsIn(expression.whenTrue), ...pathsIn(expression.whenFalse)];
  }
  // Discovery's helper builds a query string. Resolve its return statement
  // from the source rather than mirroring the path here.
  if (ts.isCallExpression(expression) && ts.isIdentifier(expression.expression)) {
    const helper = expression.expression.text;
    const declaration = expression.getSourceFile().statements.find((statement): statement is ts.FunctionDeclaration =>
      ts.isFunctionDeclaration(statement) && statement.name?.text === helper);
    const returned = declaration?.body?.statements.find(ts.isReturnStatement)?.expression;
    if (returned) return pathsIn(returned);
  }
  return [];
}

function pathKey(path: string): string {
  return path.split("?")[0]!.replace(/\{[^}]*\}/g, "{}");
}

test("frontend HTTP calls have documented backend paths and methods", () => {
  const methods = new Map(Object.entries(document.paths).map(([path, operations]) => [
    pathKey(path), new Set(Object.keys(operations as Record<string, unknown>)),
  ]));
  const missing: string[] = [];
  let checked = 0;
  for (const file of readdirSync(source, { recursive: true, encoding: "utf8" })) {
    if (!/\.tsx?$/.test(file) || /\.d\.ts$/.test(file)) continue;
    const code = readFileSync(new URL(file, source), "utf8");
    const tree = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true);
    function visit(node: ts.Node) {
      if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
        const helper = node.expression.text;
        const path = node.arguments[0];
        if (path && helpers[helper]) {
          const shapes = pathsIn(path);
          if (!shapes.length) missing.push(`${file}: cannot determine path for ${node.getText()}`);
          for (const shape of shapes) {
            checked++;
            if (!methods.get(pathKey(shape))?.has(helpers[helper])) {
              missing.push(`${file}: ${helpers[helper]} ${shape}`);
            }
          }
        } else if (path && helper === "fetch") {
          const internal = pathsIn(path).filter((shape) => /^\/api\/[a-z]/.test(shape));
          if (internal.length) {
            const options = node.arguments[1];
            const match = options?.getText().match(/\bmethod:\s*["'](\w+)["']/);
            const method = match?.[1]?.toLowerCase() ?? "get";
            for (const shape of internal) {
              checked++;
              if (!methods.get(pathKey(shape.slice(4)))?.has(method)) missing.push(`${file}: ${method} ${shape}`);
            }
          }
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(tree);
  }
  assert.ok(checked > 50, `only checked ${checked} frontend requests`);
  assert.deepEqual(missing, []);
});
