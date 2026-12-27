#!/usr/bin/env node
// gherkin-to-playwright / fail-first-proof: node trace.js specs/NNN/spec.md tests   -> reports/traceability.md  (exit 1 if a requirement has no test)
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const fs = require("fs"), path = require("path"); const [, , spec, tdir = "tests"] = process.argv; if (!spec) { console.error("usage: trace.js <spec.md> [testsDir]"); process.exit(2); }
const reqs = [...new Set((fs.readFileSync(spec, "utf8").match(/^\|\s*(REQ-[\w]+-\d+)\s*\|/gm) || []).map(s => s.match(/REQ-[\w]+-\d+/)[0]))];
const hits = {}; (function walk(p) { if (!fs.existsSync(p)) return; for (const n of fs.readdirSync(p)) { const q = path.join(p, n); if (fs.statSync(q).isDirectory()) walk(q); else if (/\.(test|spec)\.|\.feature$/.test(n)) { const t = fs.readFileSync(q, "utf8"); for (const r of reqs) if (t.includes(r)) (hits[r] = hits[r] || []).push(q); } } })(tdir);
const rows = reqs.map(r => `| ${r} | ${(hits[r] || []).join(", ") || "NONE"} | ${hits[r] ? "covered" : "MISSING"} |`);
fs.mkdirSync("reports", { recursive: true }); fs.writeFileSync("reports/traceability.md", "# Traceability\n\n| Requirement | Tests | Status |\n|---|---|---|\n" + rows.join("\n") + "\n");
const miss = reqs.filter(r => !hits[r]); console.log(`requirements ${reqs.length}, covered ${reqs.length - miss.length}`); if (miss.length) { console.error("no test for: " + miss.join(", ")); process.exit(1); }
