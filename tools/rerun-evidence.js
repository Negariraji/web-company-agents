#!/usr/bin/env node
// CI: do not trust committed evidence. Re-run the required skill scripts for every in_review/merged task and compare the exit code
// with the logged one. A forged or outdated log is caught. node tools/rerun-evidence.js [specs-dir]
const fs = require("fs"), path = require("path"), cp = require("child_process");
const { loadBoard } = require("./orchestrator/board");
const req = JSON.parse(fs.readFileSync(".agents/required-evidence.json", "utf8"));
const logf = "project/evidence/log.jsonl"; const log = fs.existsSync(logf) ? fs.readFileSync(logf, "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l)) : [];
const root = process.argv[2] || "specs"; let bad = 0, n = 0;
for (const d of fs.existsSync(root) ? fs.readdirSync(root) : []) {
  const f = path.join(root, d, "tasks.md"); if (!fs.existsSync(f)) continue;
  for (const t of loadBoard(f)) {
    if (!/^(in_review|merged)$/.test(t.status)) continue;
    for (const r of req[t.owner] || []) {
      const runs = log.filter(e => e.task === t.id && e.skill === r.skill && e.script === r.script); if (!runs.length) continue;
      const last = runs[runs.length - 1]; n++;
      if (r.args && !new RegExp(r.args).test((last.args || []).join(" "))) { bad++; console.error(`${t.id} ${r.skill}/${r.script}: run on the wrong target "${(last.args || []).join(" ")}"`); continue; }
      const x = cp.spawnSync("node", [path.join(".agents", "skills", r.skill, "scripts", r.script), ...(last.args || [])], { encoding: "utf8" });
      if (x.status !== last.exit) { bad++; console.error(`${t.id} ${r.skill}/${r.script}: logged exit ${last.exit}, fresh run exit ${x.status}`); }
    }
  }
}
console.log(`${n} script run(s) repeated, ${bad} mismatch(es)`); process.exit(bad ? 1 : 0);
