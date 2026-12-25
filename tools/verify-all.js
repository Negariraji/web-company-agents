#!/usr/bin/env node
// Independent check (use in CI): every task that is in_review or merged must have complete evidence and a report.
// node tools/verify-all.js [specs-dir]     Does not rely on agent hooks, so a skipped hook cannot hide missing work.
const fs = require("fs"), path = require("path"), cp = require("child_process");
const root = process.argv[2] || "specs"; let bad = 0, n = 0;
for (const d of fs.existsSync(root) ? fs.readdirSync(root) : []) {
  const f = path.join(root, d, "tasks.md"); if (!fs.existsSync(f)) continue;
  for (const line of fs.readFileSync(f, "utf8").split("\n")) {
    const c = line.split("|").map(s => s.trim()); if (!/^T-\d+-\d+$/.test(c[1] || "")) continue;
    const status = c[c.length - 2]; if (!/^(in_review|merged)$/.test(status)) continue;
    n++; const r = cp.spawnSync("node", ["tools/verify-evidence.js", c[3], c[1]], { encoding: "utf8" });
    if (r.status !== 0) { bad++; console.error(`${c[1]} (${status}, ${c[3]}): ${(r.stderr || r.stdout).trim().split("\n").slice(1).join("; ")}`); }
  }
}
console.log(`${n} task(s) checked, ${bad} without complete evidence`); process.exit(bad ? 1 : 0);
