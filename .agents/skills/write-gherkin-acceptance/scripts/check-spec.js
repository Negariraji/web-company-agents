#!/usr/bin/env node
// requirements-quality-check: node check-spec.js specs/NNN/spec.md   (exit 1 on findings)
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const fs = require("fs"); const f = process.argv[2];
if (!f || !fs.existsSync(f)) { console.error("usage: check-spec.js <spec.md>"); process.exit(2); }
const t = fs.readFileSync(f, "utf8"), out = [];
for (const h of ["## Stories", "## Requirements", "## Acceptance criteria", "## Non-functional", "## Out of scope", "## Open questions"]) if (!t.includes(h)) out.push(`missing section: ${h}`);
const vague = /\b(fast|quick(ly)?|easy|simple|user-friendly|appropriate|etc\.?|robust|modern|intuitive|as needed|several|many|some)\b/gi;
t.split("\n").forEach((l, i) => { const m = l.match(vague); if (m && !l.startsWith("#")) out.push(`line ${i + 1}: vague word "${m[0]}" (use a measurable term)`); });
const reqs = [...new Set(t.match(/REQ-[\w]+-\d+/g) || [])];
const defs = (t.match(/^\|?\s*(REQ-[\w]+-\d+)\s*\|/gm) || []).map(s => s.match(/REQ-[\w]+-\d+/)[0]);
const acSection = (t.split("## Acceptance criteria")[1] || "").split(/\n## /)[0];
const tagged = new Set(acSection.match(/@?REQ-[\w]+-\d+/g)?.map(s => s.replace("@", "")) || []);
if (!defs.length) out.push("no requirement rows found (expected table rows starting with REQ-NNN-xx)");
for (const r of defs) if (!tagged.has(r)) out.push(`${r} has no acceptance scenario`);
for (const r of tagged) if (!defs.includes(r)) out.push(`scenario tagged ${r} has no requirement`);
const scen = (acSection.match(/Scenario:/g) || []).length, err = (acSection.match(/Scenario:.*(error|invalid|denied|fail|empty|unauthori[sz]ed|forbidden|not found)/gi) || []).length;
if (defs.length && !err) out.push("no failure/permission scenario found (add at least one error case)");
if (/Status:\s*approved/i.test(t) === false && /gates/.test(f) === false) { /* draft is allowed */ }
console.log(`requirements: ${defs.length}, scenarios: ${scen}, tagged: ${tagged.size}`);
if (out.length) { console.error(out.join("\n")); process.exit(1); } console.log("OK");
