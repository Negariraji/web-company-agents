#!/usr/bin/env node
// api-contract-first / rest-api-design: node check-contract.js api/openapi.yaml   (every operation needs x-authz, responses, and error responses)
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const fs = require("fs"); const f = process.argv[2]; if (!f || !fs.existsSync(f)) { console.error("usage: check-contract.js <openapi.yaml>"); process.exit(2); }
const lines = fs.readFileSync(f, "utf8").split("\n"), out = []; let path = null, ops = [];
lines.forEach((l, i) => { let m; if ((m = l.match(/^  (\/\S*):\s*$/))) path = m[1]; else if (path && (m = l.match(/^    (get|post|put|patch|delete):\s*$/))) ops.push({ path, method: m[1].toUpperCase(), start: i, body: [] }); else if (ops.length && /^\s{5,}/.test(l)) ops[ops.length - 1].body.push(l); else if (/^\S/.test(l)) path = null; });
if (!/^openapi:\s*3/m.test(lines.join("\n"))) out.push("missing openapi: 3.x header");
if (!ops.length) out.push("no operations found");
for (const o of ops) { const b = o.body.join("\n"), id = `${o.method} ${o.path}`; if (!/x-authz:/.test(b)) out.push(`${id}: missing x-authz policy`); if (!/responses:/.test(b)) out.push(`${id}: missing responses`); else if (!/["']?(4\d\d|default)["']?:/.test(b)) out.push(`${id}: no error response (4xx/default) declared`); if (o.method !== "GET" && !/requestBody:/.test(b) && !/\{/.test(o.path)) out.push(`${id}: ${o.method} without requestBody`); }
console.log(`operations: ${ops.length}`); if (out.length) { console.error(out.join("\n")); process.exit(1); } console.log("OK");
