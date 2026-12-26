#!/usr/bin/env node
// react-bits-integration: node guard-redistribution.js <toolkit-root>
// The toolkit (agents, skills, templates) must not carry React components. The license allows use inside a client's site, not redistribution.
const fs = require("fs"), path = require("path");
const root = process.argv[2] || "."; const bad = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (["node_modules", ".git", "project", "examples", "tests"].includes(e.name)) continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(jsx|tsx)$/.test(e.name) && /(^|\/)\.agents\/|(^|\/)templates\//.test(p.replace(/\\/g, "/"))) bad.push(p); } })(root);
if (bad.length) { console.error("React component files inside the toolkit (not allowed):\n" + bad.join("\n")); process.exit(1); } console.log("OK: no React component source in the toolkit");
