#!/usr/bin/env node
// api-reference-from-openapi: node gen-ref.js api/openapi.yaml docs/dev/api-reference.md
const fs = require("fs"); const [, , f, o = "docs/dev/api-reference.md"] = process.argv; if (!f) { console.error("usage: gen-ref.js <openapi.yaml> [out.md]"); process.exit(2); }
const L = fs.readFileSync(f, "utf8").split("\n"); let path = null, cur = null; const ops = [];
for (const l of L) { let m; if ((m = l.match(/^  (\/\S*):\s*$/))) path = m[1]; else if (path && (m = l.match(/^    (get|post|put|patch|delete):\s*$/))) ops.push(cur = { path, method: m[1].toUpperCase(), summary: "", authz: "", codes: [] }); else if (cur) { if ((m = l.match(/^\s+summary:\s*(.+)/))) cur.summary = m[1]; else if ((m = l.match(/^\s+x-authz:\s*(.+)/))) cur.authz = m[1]; else if ((m = l.match(/^\s{8}["']?(\d{3}|default)["']?:/))) cur.codes.push(m[1]); } }
const t = "# API reference (generated from api/openapi.yaml; do not edit by hand)\n\n| Method | Path | Summary | Policy | Responses |\n|---|---|---|---|---|\n" + ops.map(p => `| ${p.method} | ${p.path} | ${p.summary} | ${p.authz} | ${p.codes.join(", ")} |`).join("\n") + "\n";
fs.mkdirSync(require("path").dirname(o), { recursive: true }); fs.writeFileSync(o, t); console.log(`wrote ${o} (${ops.length} operations)`);
