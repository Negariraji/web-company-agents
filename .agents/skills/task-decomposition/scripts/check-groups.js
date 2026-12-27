#!/usr/bin/env node
// task-decomposition / parallel-grouping plan checker (book 8.10): node check-groups.js specs/NNN/tasks.md
// Rules: every Must requirement is covered by a task; dependencies exist and have no cycle; a task never depends on a task in the same or a later group;
// there is an end-to-end test task and an integration task; tasks of one group never edit the same file; owners may only write their own paths (ownership.yaml).
// Tables in the older format (Files column, no Risk column) are checked too, but rules 1 and the integration part of 4 are only warnings for them.
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const fs = require("fs"), path = require("path");
const { loadBoard } = require(path.resolve(__dirname, "../../../../tools/orchestrator/board"));
const f = process.argv[2]; if (!f || !fs.existsSync(f)) { console.error("usage: check-groups.js <tasks.md>"); process.exit(2); }
const tasks = loadBoard(f), out = [], warn = [], legacy = tasks.some(t => t.legacy), flag = m => (legacy ? warn : out).push(m);
if (!tasks.length) out.push("no task rows found");
const sp = path.join(path.dirname(f), "spec.md"), taskText = fs.readFileSync(f, "utf8");
if (fs.existsSync(sp)) for (const m of fs.readFileSync(sp, "utf8").matchAll(/(REQ-\d+-\d+)[^\n]*\|\s*Must/g)) if (!taskText.includes(m[1])) flag(`${m[1]} is not covered by any task (mention its id in the task details)`);
const ids = new Set(tasks.map(t => t.id));
for (const t of tasks) for (const d of t.dependsOn) if (!ids.has(d)) out.push(`${t.id} depends on unknown ${d}`);
const visiting = new Set(), done = new Set();
const visit = id => { if (done.has(id)) return; if (visiting.has(id)) { out.push(`cycle at ${id}`); return; } visiting.add(id); (tasks.find(t => t.id === id) || { dependsOn: [] }).dependsOn.forEach(visit); visiting.delete(id); done.add(id); };
tasks.forEach(t => visit(t.id));
for (const t of tasks) for (const d of t.dependsOn) { const p = tasks.find(x => x.id === d); if (p && p.group >= t.group) out.push(`${t.id} (group ${t.group}) depends on ${d} (group ${p.group}); a dependency must be in an earlier group`); }
if (!tasks.some(t => t.owner === "test-engineer")) out.push("no end-to-end test task (owner test-engineer)");
if (!tasks.some(t => /connect|integrat/i.test(t.title))) flag("no integration task (a title with connect or integrate)");
const own = path.resolve(__dirname, "../../../ownership.yaml");
const owners = fs.existsSync(own) ? fs.readFileSync(own, "utf8").split("\n").map(l => l.match(/^(\S.*?): \[(.*)\]/)).filter(Boolean).map(m => ({ g: m[1], a: m[2].split(",").map(s => s.trim()) })) : [];
const rx = g => new RegExp("^" + g.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*\*/g, "\u0000").replace(/\*/g, "[^/]*").replace(/\u0000/g, ".*") + "$");
for (const t of tasks) {
  if (!t.files.length) out.push(`${t.id}: no files listed (add a line "${t.id} Files: path, path" under Task details)`);
  if (owners.length) for (const fl of t.files) if (!owners.some(o => o.a.includes(t.owner) && (rx(o.g).test(fl) || o.g === fl))) out.push(`${t.id}: ${t.owner} may not write ${fl} (ownership.yaml)`);
}
for (const g of [...new Set(tasks.map(t => t.group))]) { const m = {}; for (const t of tasks.filter(x => x.group === g)) for (const fl of t.files) (m[fl] = m[fl] || []).push(t.id); for (const [fl, ts] of Object.entries(m)) if (ts.length > 1) out.push(`group ${g}: ${ts.join(" and ")} both edit ${fl}`); }
console.log(`tasks: ${tasks.length}${legacy ? " (older table format)" : ""}`);
if (warn.length) console.log("warnings:\n" + warn.join("\n"));
if (out.length) { console.error(out.join("\n")); process.exit(1); } console.log("OK");
