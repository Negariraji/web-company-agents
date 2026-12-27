#!/usr/bin/env node
// dependency-hygiene: node check-deps.js [package.json]   compares dependencies with .agents/approved-deps.json
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const fs = require("fs"); const f = process.argv[2] || "package.json";
if (!fs.existsSync(f)) { if (process.argv[2]) { console.error("package.json not found: " + f + " (a check that looked at nothing proves nothing)"); process.exit(2); } console.log("no package.json: nothing to check"); process.exit(0); }
const p = JSON.parse(fs.readFileSync(f, "utf8")), all = { ...p.dependencies, ...p.devDependencies };
const ap = ".agents/approved-deps.json"; const ok = fs.existsSync(ap) ? JSON.parse(fs.readFileSync(ap, "utf8")).approved : [];
const bad = Object.entries(all).filter(([n]) => !ok.includes(n)).map(([n, v]) => `${n}@${v}: not approved (ask a human, then add to .agents/approved-deps.json)`);
const loose = Object.entries(all).filter(([, v]) => /^[\^~*]|latest/.test(v)).map(([n, v]) => `${n}@${v}: version not pinned`);
if (bad.length || loose.length) { console.error([...bad, ...loose].join("\n")); process.exit(1); } console.log(`OK: ${Object.keys(all).length} dependencies, all approved and pinned`);
