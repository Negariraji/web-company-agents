#!/usr/bin/env node
// tools/orchestrator/run.js - the build stage of the book's workflow (book 2.9), dependency-free Node.
//   node tools/orchestrator/run.js specs/NNN [--auto-merge] [--no-verify]
// Rules (same as the book): the G3 gate is checked before any agent starts; only tasks whose dependencies are merged run, at most MAX_PARALLEL at a time;
// attempt limit per task; budget for the whole stage (80% warning, 100% stop); the reviewer is a different agent; risky tags always reach a human.
// Additions: a task is accepted only if tools/verify-evidence.js passes (skills really ran, report written) unless --no-verify (demo only).
const cp = require("child_process"), { loadBoard, saveBoard } = require("./board"), { gateApproved, notify } = require("./humans"), { runAgent } = require("./agent-runtime");
const args = process.argv.slice(2), specDir = args.find(a => !a.startsWith("--"));
if (!specDir) { console.error("usage: run.js specs/NNN [--auto-merge] [--no-verify]"); process.exit(2); }
const MAX_PARALLEL = Number(process.env.MAX_PARALLEL || 3), MAX_ATTEMPTS = Number(process.env.MAX_ATTEMPTS || 3), BUDGET = Number(process.env.BUDGET_USD || 35);
const autoMerge = args.includes("--auto-merge"), verify = !args.includes("--no-verify");
(async () => {
  if (!gateApproved(specDir, "G3")) { console.error(`G3 (plan approved) is not recorded in ${specDir}/gates.yaml. No agent was started.`); process.exit(1); }
  const path = `${specDir}/tasks.md`, tasks = loadBoard(path); let spent = 0, warned = false, waiting = 0;
  const known = new Set(tasks.map(t => t.id)); const bad = tasks.flatMap(t => t.dependsOn.filter(d => !known.has(d)).map(d => `${t.id} depends on unknown ${d}`));
  if (bad.length) { notify("tech-lead", "Plan is broken: " + bad.join("; ")); console.error(bad.join("\n")); process.exit(1); }
  const isReady = t => (t.status === "todo" || t.status === "changes_requested") && t.dependsOn.every(d => tasks.find(x => x.id === d).status === "merged");
  const ran = new Set();
  for (;;) {
    if (spent >= BUDGET) { notify("tech-lead", `Budget reached (${spent.toFixed(2)} USD). Build stopped.`); process.exit(1); }
    if (!warned && spent >= 0.8 * BUDGET) { warned = true; notify("tech-lead", "80% of budget used."); }
    const ready = tasks.filter(t => isReady(t) && !(ran.has(t.id) && t.status === "todo" && !process.env.AGENT_RUNNER)).slice(0, MAX_PARALLEL);
    if (!ready.length) break;
    if (!process.env.AGENT_RUNNER) { // dry run
      for (const t of ready) { await runAgent(t.owner, { task: t.id, prompt: `Implement ${t.id} (${t.title}) from ${path}. Files you may edit: ${t.files.join(", ") || "see tasks.md"}. Follow AGENTS.md and the tdd-loop skill.` }); console.log(`dry run: brief for ${t.id} -> ${t.owner}`); }
      console.log("No AGENT_RUNNER set: nothing was started. Hand the briefs in project/dispatch/ to your agents, or set AGENT_RUNNER (see agent-runtime.js)."); process.exit(0);
    }
    await Promise.all(ready.map(async t => {
      ran.add(t.id); t.status = "in_progress"; t.attempts += 1; saveBoard(path, tasks);
      const r = await runAgent(t.owner, { task: t.id, prompt: `Implement ${t.id} (${t.title}) from ${path}. Files you may edit: ${t.files.join(", ") || "see tasks.md"}. Follow AGENTS.md and the tdd-loop skill.` });
      spent += r.costUsd; t.costUsd += r.costUsd;
      if (r.needsHuman) { t.status = "blocked"; notify("product-owner", `${t.id} needs a decision: ${r.needsHuman}`); return; }
      let ok = r.ok, why = r.summary;
      if (ok && verify) { const v = cp.spawnSync("node", ["tools/verify-evidence.js", t.owner, t.id], { encoding: "utf8" }); if (v.status !== 0) { ok = false; why = (v.stderr || v.stdout).trim().split("\n").slice(1).join("; "); } }
      if (!ok) { t.status = t.attempts >= MAX_ATTEMPTS ? "blocked" : "todo"; if (t.status === "blocked") notify("tech-lead", `${t.id} failed ${MAX_ATTEMPTS} times: ${why}`); else console.log(`${t.id} attempt ${t.attempts} not accepted: ${why}`); return; }
      t.status = "in_review";
      const rv = await runAgent("code-reviewer", { task: t.id, prompt: `Review the work of ${t.owner} for ${t.id} against ${specDir}/spec.md and design.md. Do not change code. Reply with APPROVE, CHANGES or HUMAN and your reasons.` });
      spent += rv.costUsd; const verdict = (rv.fullOutput || rv.summary || "").match(/\b(APPROVE|CHANGES|HUMAN)\b/); const word = verdict ? verdict[1] : "HUMAN";
      if (word === "CHANGES") t.status = "changes_requested";
      else if (t.riskTags.length || word === "HUMAN" || !autoMerge) { notify("tech-lead", `Please review ${t.id} (${t.riskTags.join(", ") || (word === "HUMAN" ? "reviewer asked" : "merge is done by a human")})`); waiting++; }
      else t.status = "merged";
    }));
    saveBoard(path, tasks);
  }
  const left = tasks.filter(t => t.status !== "merged");
  if (!left.length) { notify("product-owner", `All build tasks merged for ${specDir}. Verification starts; G4 packet will follow.`); process.exit(0); }
  const blocked = left.filter(t => t.status === "blocked");
  console.log(`Not merged: ${left.map(t => `${t.id}=${t.status}`).join(", ")}`);
  if (blocked.length) { notify("tech-lead", `No task can start. Blocked: ${blocked.map(t => t.id).join(", ")}`); process.exit(1); }
  console.log("Waiting for human review or merge."); process.exit(0);
})();
