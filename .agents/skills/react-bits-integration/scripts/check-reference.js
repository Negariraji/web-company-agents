#!/usr/bin/env node
// react-bits-integration: node check-reference.js <project-dir>
// If the project contains files named like React Bits items (e.g. src/components/BlurText.jsx), it needs THIRD_PARTY_NOTICES.md naming React Bits and its license,
// and some handling of prefers-reduced-motion. Projects that use no item pass.
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const fs = require("fs"), path = require("path");
const dir = process.argv[2]; if (!dir || !fs.existsSync(dir)) { console.error("usage: check-reference.js <project-dir>"); process.exit(2); }
const idx = JSON.parse(fs.readFileSync(path.join(__dirname, "../references/react-bits-index.json"), "utf8")), names = new Set(idx.items.map(i => i.name));
const files = []; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (["node_modules", ".git", "dist", "build"].includes(e.name)) continue; const p = path.join(d, e.name); e.isDirectory() ? walk(p) : files.push(p); } })(dir);
const used = [...new Set(files.filter(f => /\.(jsx?|tsx?|css)$/.test(f)).map(f => path.basename(f).replace(/\.[^.]+$/, "")).filter(n => names.has(n)))];
const out = [];
if (!used.length) { console.log("no React Bits item found in the project; nothing to check"); process.exit(0); }
const notice = files.find(f => /THIRD_PARTY_NOTICES/i.test(path.basename(f)));
if (!notice) out.push("THIRD_PARTY_NOTICES.md is missing (needs the React Bits copyright and license: MIT + Commons Clause)");
else { const t = fs.readFileSync(notice, "utf8"); if (!/react bits/i.test(t) || !/commons clause/i.test(t)) out.push("THIRD_PARTY_NOTICES.md must name React Bits and the MIT + Commons Clause license"); }
const code = files.filter(f => /\.(jsx?|tsx?|css|html)$/.test(f)).map(f => fs.readFileSync(f, "utf8")).join("\n");
if (!/prefers-reduced-motion|matchMedia\(\s*["'`]\(prefers-reduced-motion/.test(code)) out.push("no handling of prefers-reduced-motion found (stop or simplify animations for people who ask for less motion)");
console.log("React Bits items found: " + used.join(", "));
if (out.length) { console.error(out.join("\n")); process.exit(1); } console.log("OK");
