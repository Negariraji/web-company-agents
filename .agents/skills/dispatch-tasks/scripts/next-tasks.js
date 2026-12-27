#!/usr/bin/env node
// dispatch-tasks: node next-tasks.js specs/NNN   -> lists ready tasks, writes briefs to project/dispatch/
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const fs = require("fs"), path = require("path");
const { loadBoard } = require(require("path").resolve(__dirname, "../../../../tools/orchestrator/board"));
const dir = process.argv[2]; if (!dir) { console.error("usage: next-tasks.js specs/NNN"); process.exit(2); }
const tf = path.join(dir, "tasks.md"), gf = path.join(dir, "gates.yaml");
const rows = loadBoard(tf).map(t => ({ ...t, deps: t.dependsOn }));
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
