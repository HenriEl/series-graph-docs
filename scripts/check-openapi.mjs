// Checks that the API description and the guides agree.
//
//   npm run check
//
// 1. openapi/openapi.yaml parses, every $ref resolves, every operation has an
//    id, a tag and a summary, and every path parameter is declared.
// 2. Every "METHOD /path" the guides mention is an operation in the file.
// 3. With API_ROUTES=<file with one "METHOD /path" per line>, the file and
//    that list describe the same operations (used to compare with the server).
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

const root = new URL("..", import.meta.url).pathname;
const spec = parse(readFileSync(join(root, "openapi/openapi.yaml"), "utf8"));
const problems = [];
const METHODS = ["get", "post", "put", "patch", "delete"];

const resolve = (ref) => ref.replace(/^#\//, "").split("/").reduce((node, key) => node?.[key], spec);
(function walk(node, at) {
  if (Array.isArray(node)) return node.forEach((child, i) => walk(child, `${at}[${i}]`));
  if (!node || typeof node !== "object") return;
  if (typeof node.$ref === "string" && resolve(node.$ref) === undefined) problems.push(`${at}: ${node.$ref} does not exist`);
  for (const [key, child] of Object.entries(node)) walk(child, `${at}/${key}`);
})(spec, "");

const tags = new Set((spec.tags || []).map((t) => t.name));
const ids = new Set();
const operations = new Set();
const deref = (p) => (p.$ref ? resolve(p.$ref) : p);
for (const [path, item] of Object.entries(spec.paths)) {
  for (const method of METHODS) {
    const op = item[method];
    if (!op) continue;
    const name = `${method.toUpperCase()} ${path}`;
    operations.add(name.replace(/\{[^}]+\}/g, "{}"));
    if (!op.operationId) problems.push(`${name}: no operationId`);
    else if (ids.has(op.operationId)) problems.push(`${name}: operationId ${op.operationId} is used twice`);
    ids.add(op.operationId);
    if (!op.summary) problems.push(`${name}: no summary`);
    for (const tag of op.tags || [""]) if (!tags.has(tag)) problems.push(`${name}: unknown tag "${tag}"`);
    if (!op.responses || !Object.keys(op.responses).some((s) => s.startsWith("2"))) problems.push(`${name}: no success response`);
    const declared = new Set([...(item.parameters || []), ...(op.parameters || [])].map(deref).filter((p) => p?.in === "path").map((p) => p.name));
    for (const [, param] of path.matchAll(/\{([^}]+)\}/g)) {
      if (!declared.has(param)) problems.push(`${name}: path parameter {${param}} is not declared`);
    }
    for (const scheme of (op.security || []).flatMap(Object.entries)) {
      const known = spec.components.securitySchemes[scheme[0]];
      if (!known) problems.push(`${name}: unknown security scheme ${scheme[0]}`);
      for (const scope of scheme[1]) {
        if (!known?.flows?.authorizationCode?.scopes?.[scope]) problems.push(`${name}: unknown scope ${scope}`);
      }
    }
  }
}

// The guides: `GET /shows/{tmdb_id}` in backticks, with or without a query.
const files = [];
(function list(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (name !== "reference") list(full);
    } else if (/\.mdx?$/.test(name)) files.push(full);
  }
})(join(root, "docs"));
const shape = (path) => path.split("?")[0].replace(/\{[^}]+\}/g, "{}").replace(/\/$/, "");
for (const file of files) {
  const text = readFileSync(file, "utf8");
  for (const [, method, path] of text.matchAll(/`(GET|POST|PUT|PATCH|DELETE) (\/[^`\s]*)`/g)) {
    if (path.includes("…")) continue; // "GET …/comments" style shorthand
    if (!operations.has(`${method} ${shape(path)}`)) problems.push(`${file.replace(root, "")}: ${method} ${path} is not in the API description`);
  }
}

if (process.env.API_ROUTES) {
  const server = new Set(
    readFileSync(process.env.API_ROUTES, "utf8").split("\n").map((l) => l.trim()).filter(Boolean)
      .map((l) => { const [m, p] = l.split(/\s+/); return `${m.toUpperCase()} ${p.replace(/:[A-Za-z]+/g, "{}")}`; })
  );
  for (const op of operations) if (!server.has(op)) problems.push(`described but not served: ${op}`);
  for (const op of server) if (!operations.has(op)) problems.push(`served but not described: ${op}`);
}

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} problem(s).`);
  process.exit(1);
}
console.log(`OK: ${operations.size} operations, ${files.length} guide pages checked.`);
