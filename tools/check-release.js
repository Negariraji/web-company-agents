#!/usr/bin/env node
// Every feature spec (specs/NNN-*) must have G1..G6 approved in gates.yaml before a release. node tools/check-release.js
const fs = require("fs"); let bad = 0, n = 0; const root = process.argv[2] || "specs";
for (const d of fs.existsSync(root) ? fs.readdirSync(root) : []) {
  if (!/^\d{3}-/.test(d) || d === "000-template") continue;
  const p = `${root}/${d}/gates.yaml`; n++;
  const t = fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "";
  const missing = ["G1", "G2", "G3", "G4", "G5", "G6"].filter(g => !new RegExp("^" + g + ":\\s*\\{", "m").test(t));
  if (missing.length) { bad++; console.error(`${d}: not approved yet: ${missing.join(", ")}`); }
}
console.log(`${n} spec(s) checked, ${bad} not ready for release`); process.exit(bad ? 1 : 0);
