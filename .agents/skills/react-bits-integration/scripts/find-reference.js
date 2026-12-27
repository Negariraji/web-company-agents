#!/usr/bin/env node
// react-bits-integration: node find-reference.js "<need in plain words>" [--limit 8]
// Searches names and keywords in references/react-bits-index.json. It only suggests; confirm the item in the official registry.
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const fs = require("fs"), path = require("path");
const q = process.argv.slice(2).filter(a => !a.startsWith("--") && !/^\d+$/.test(a)).join(" ").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
const li = process.argv.indexOf("--limit"), limit = li > 0 ? Number(process.argv[li + 1]) : 8;
if (!q.length) { console.error('usage: find-reference.js "<need>" [--limit N]'); process.exit(2); }
const idx = JSON.parse(fs.readFileSync(path.join(__dirname, "../references/react-bits-index.json"), "utf8"));
const score = it => q.reduce((s, w) => s + (it.name.toLowerCase().includes(w) ? 3 : 0) + (it.keywords.some(k => k === w) ? 2 : it.keywords.some(k => k.includes(w) || w.includes(k)) ? 1 : 0), 0);
const hits = idx.items.map(it => ({ it, s: score(it) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s || a.it.name.localeCompare(b.it.name)).slice(0, limit);
if (!hits.length) { console.log("no candidate found; try other words, or do not use a library"); process.exit(1); }
for (const { it } of hits) console.log(`${it.name}\t${it.category}\tvariants: ${["JS-CSS", "JS-TW", "TS-CSS", "TS-TW"].map(v => it.name + "-" + v).join(" ")}`);
console.log("License: MIT + Commons Clause (use inside the client's site; never redistribute the components). Confirm the exact name at https://reactbits.dev/r/registry.json");
