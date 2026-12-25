#!/usr/bin/env node
// dependency-hygiene: node check-deps.js [package.json]   compares dependencies with .agents/approved-deps.json
const fs = require("fs"); const f = process.argv[2] || "package.json";
if (!fs.existsSync(f)) { console.log("no package.json: nothing to check"); process.exit(0); }
const p = JSON.parse(fs.readFileSync(f, "utf8")), all = { ...p.dependencies, ...p.devDependencies };
const ap = ".agents/approved-deps.json"; const ok = fs.existsSync(ap) ? JSON.parse(fs.readFileSync(ap, "utf8")).approved : [];
const bad = Object.entries(all).filter(([n]) => !ok.includes(n)).map(([n, v]) => `${n}@${v}: not approved (ask a human, then add to .agents/approved-deps.json)`);
const loose = Object.entries(all).filter(([, v]) => /^[\^~*]|latest/.test(v)).map(([n, v]) => `${n}@${v}: version not pinned`);
if (bad.length || loose.length) { console.error([...bad, ...loose].join("\n")); process.exit(1); } console.log(`OK: ${Object.keys(all).length} dependencies, all approved and pinned`);
