#!/usr/bin/env node
// Runs in CI on every pull request. Refuses code changes before G3 (plan approved), and release before G1-G5.
const fs = require("fs"), cp = require("child_process");
const changed = cp.execSync("git diff --name-only origin/main", { encoding: "utf8" }).split("\n").filter(Boolean);
const specs = [...new Set(changed.map(f => (f.match(/^specs\/(\d{3}-[\w-]+)\//) || [])[1]).filter(s => s && s !== "000-template"))];
const touchesCode = changed.some(f => (/^(src|app|public|db|project)\//.test(f) || f === "server.js" || f === "package.json") && !f.endsWith(".gitkeep") && !f.startsWith("project/evidence/"));
const approved = (txt, g) => new RegExp("^" + g + ":\\s*\\{", "m").test(txt);
for (const s of specs.length ? specs : [process.env.SPEC].filter(Boolean)) {
  const p = `specs/${s}/gates.yaml`; if (!fs.existsSync(p)) continue;
  const t = fs.readFileSync(p, "utf8");
  if (touchesCode && !approved(t, "G3")) { console.error(`Code changes for ${s} before plan approval (G3). Stop.`); process.exit(1); }
  if (process.env.RELEASE && !["G1","G2","G3","G4","G5"].every(g => approved(t, g))) { console.error(`Release of ${s} needs G1 to G5 approved.`); process.exit(1); }
}
