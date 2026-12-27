#!/usr/bin/env node
// Refuses "done" unless the agent ran its required skill scripts for this task with exit 0, the evidence files are untouched,
// and a report for the task exists in docs/status/reports.md.   node tools/verify-evidence.js <agent> <TASK-ID>
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const [, , agent, task] = process.argv; if (!agent || !task) { console.error("usage: verify-evidence.js <agent> <TASK-ID>"); process.exit(2); }
const req = JSON.parse(fs.readFileSync(".agents/required-evidence.json", "utf8"))[agent] || [];
const logf = "project/evidence/log.jsonl"; const log = fs.existsSync(logf) ? fs.readFileSync(logf, "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l)) : [];
const out = [];
for (const r of req) {
  const runs = log.filter(e => e.task === task && e.skill === r.skill && e.script === r.script);
  if (!runs.length) { out.push(`missing evidence: ${r.skill}/${r.script} was never run for ${task}`); continue; }
  const last = runs[runs.length - 1], f = path.join("project", "evidence", task, `${r.skill}__${r.script}.txt`);
  if (!fs.existsSync(f)) { out.push(`evidence file missing: ${f}`); continue; }
  const h = crypto.createHash("sha256").update(fs.readFileSync(f, "utf8")).digest("hex");
  if (r.targets && !(last.args || []).some(a => r.targets.some(x => String(a).includes(x)))) out.push(`${r.skill}/${r.script} ran on the wrong target (${JSON.stringify(last.args)}); it must check one of: ${r.targets.join(", ")}`);
  if (h !== last.sha256) out.push(`evidence file was changed after the run: ${f}`);
  if (last.exit !== 0) out.push(`${r.skill}/${r.script} last run failed (exit ${last.exit}); fix and run again`);
}
const rep = fs.existsSync("docs/status/reports.md") ? fs.readFileSync("docs/status/reports.md", "utf8") : "";
const mine = rep.split(/^### /m).slice(1).filter(b => b.includes(task) && b.toLowerCase().includes(agent.toLowerCase()));
if (!mine.length) out.push(`no report for ${agent} / ${task} in docs/status/reports.md (use docs/templates/agent-report.md)`);
else if (req.length && !/Skills run:/i.test(mine[mine.length - 1])) out.push("report has no 'Skills run:' line listing the scripts and evidence files");
if (out.length) { console.error(`${agent} ${task}: NOT DONE\n` + out.join("\n")); process.exit(2); }
console.log(`${agent} ${task}: evidence complete (${req.length} required script(s))`);
