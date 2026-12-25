#!/usr/bin/env node
// dispatch-tasks: node next-tasks.js specs/NNN   -> lists ready tasks, writes briefs to project/dispatch/
const fs = require("fs"), path = require("path");
const dir = process.argv[2]; if (!dir) { console.error("usage: next-tasks.js specs/NNN"); process.exit(2); }
const tf = path.join(dir, "tasks.md"), gf = path.join(dir, "gates.yaml");
const rows = fs.readFileSync(tf, "utf8").split("\n").map(l => l.split("|").map(s => s.trim())).filter(c => /^T-\d+-\d+$/.test(c[1] || "")).map(c => ({ id: c[1], title: c[2], owner: c[3], deps: /^(none|-|)$/i.test(c[4]) ? [] : c[4].split(/[,\s]+/).filter(Boolean), group: c[5], files: c[6], status: c[7] }));
const g3 = fs.existsSync(gf) && /^G3:\s*\{/m.test(fs.readFileSync(gf, "utf8"));
if (!g3) { console.error("G3 (plan approved) is not recorded in " + gf + ". Do not dispatch build tasks."); process.exit(1); }
const st = id => (rows.find(r => r.id === id) || {}).status;
const ready = rows.filter(r => r.status === "todo" && r.deps.every(d => st(d) === "merged"));
const groupOpen = g => g === "A" || rows.filter(r => r.group === ({ B: "A", C: "B" })[g]).every(r => r.status === "merged");
const go = ready.filter(r => groupOpen(r.group));
fs.mkdirSync("project/dispatch", { recursive: true });
for (const r of go) fs.writeFileSync(`project/dispatch/${r.id}.md`, `# ${r.id} ${r.title}\nOwner agent: ${r.owner}\nGroup: ${r.group}\nFiles you may edit: ${r.files}\nSpec folder: ${dir}\nSkills to run with evidence: see .agents/required-evidence.json for ${r.owner}\nWhen done: append your report to docs/status/reports.md and run tools/verify-evidence.js ${r.owner} ${r.id}\n`);
console.log(go.length ? go.map(r => `${r.id}\t${r.owner}\t${r.title}`).join("\n") : "no ready tasks");
console.log("blocked:", rows.filter(r => r.status === "blocked").map(r => r.id).join(", ") || "none");
