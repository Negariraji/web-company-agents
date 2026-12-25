#!/usr/bin/env node
// CI: do not trust committed evidence. Re-run the required skill scripts for every in_review/merged task and compare the exit code
// with the logged one. A forged or outdated log is caught. node tools/rerun-evidence.js [specs-dir]
const fs = require("fs"), path = require("path"), cp = require("child_process");
const req = JSON.parse(fs.readFileSync(".agents/required-evidence.json", "utf8"));
const logf = "project/evidence/log.jsonl"; const log = fs.existsSync(logf) ? fs.readFileSync(logf, "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l)) : [];
const root = process.argv[2] || "specs"; let bad = 0, n = 0;
for (const d of fs.existsSync(root) ? fs.readdirSync(root) : []) {
  const f = path.join(root, d, "tasks.md"); if (!fs.existsSync(f)) continue;
  for (const line of fs.readFileSync(f, "utf8").split("\n")) {
    const c = line.split("|").map(s => s.trim()); if (!/^T-\d+-\d+$/.test(c[1] || "")) continue;
    if (!/^(in_review|merged)$/.test(c[c.length - 2])) continue;
    for (const r of req[c[3]] || []) {
      const runs = log.filter(e => e.task === c[1] && e.skill === r.skill && e.script === r.script); if (!runs.length) continue;
      const last = runs[runs.length - 1]; n++;
      const x = cp.spawnSync("node", [path.join(".agents", "skills", r.skill, "scripts", r.script), ...(last.args || [])], { encoding: "utf8" });
      if (x.status !== last.exit) { bad++; console.error(`${c[1]} ${r.skill}/${r.script}: logged exit ${last.exit}, fresh run exit ${x.status}`); }
    }
  }
}
console.log(`${n} script run(s) repeated, ${bad} mismatch(es)`); process.exit(bad ? 1 : 0);
