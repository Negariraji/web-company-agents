#!/usr/bin/env node
// manage-budget: node budget.js init <limitUsd> | record <taskId> <costUsd> | check <taskId>   state in project/budget.json
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const fs = require("fs"); const F = "project/budget.json";
const [, , cmd, a, b] = process.argv; fs.mkdirSync("project", { recursive: true });
const load = () => fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, "utf8")) : { limit: 35, spent: 0, tasks: {} };
const s = load();
if (cmd === "init") { s.limit = Number(a); fs.writeFileSync(F, JSON.stringify(s, null, 1)); console.log("limit", s.limit); }
else if (cmd === "record") { const t = s.tasks[a] = s.tasks[a] || { cost: 0, attempts: 0 }; t.cost += Number(b || 0); t.attempts += 1; s.spent += Number(b || 0); fs.writeFileSync(F, JSON.stringify(s, null, 1)); console.log(JSON.stringify(t)); }
else if (cmd === "check") {
  const t = s.tasks[a] || { cost: 0, attempts: 0 }, pct = s.limit ? s.spent / s.limit * 100 : 0;
  console.log(`task ${a}: attempts ${t.attempts}, cost ${t.cost}; project ${pct.toFixed(0)}% of ${s.limit} USD`);
  if (t.attempts >= 3 || pct >= 100) { console.error("STOP: escalate (3 attempts or budget 100%)"); process.exit(2); }
  if (pct >= 80) console.log("WARNING: 80% of budget used");
} else { console.error("usage: budget.js init|record|check"); process.exit(1); }
