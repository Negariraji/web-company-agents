#!/usr/bin/env node
// changelog: node changelog.js   compiles CHANGELOG.md entries from docs/status/reports.md
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const fs = require("fs"); if (!fs.existsSync("docs/status/reports.md")) { console.error("no docs/status/reports.md"); process.exit(1); }
const blocks = fs.readFileSync("docs/status/reports.md", "utf8").split(/^### /m).slice(1);
const rows = blocks.map(b => { const h = b.split("\n")[0], m = h.match(/^(.+?) - (T-\d+-\d+|[^-]+?) - (.+)$/) || []; const w = (b.match(/Work done:\s*(.+)/) || [])[1] || ""; return w && `- ${(m[3] || "").trim()} ${(m[2] || "").trim()} (${(m[1] || h).trim()}): ${w.trim()}`; }).filter(Boolean);
const old = fs.existsSync("CHANGELOG.md") ? fs.readFileSync("CHANGELOG.md", "utf8").split("\n## Compiled")[0].trimEnd() : "# Changelog";
fs.writeFileSync("CHANGELOG.md", old + "\n\n## Compiled from agent reports\n" + rows.join("\n") + "\n"); console.log(`${rows.length} entries written to CHANGELOG.md`);
