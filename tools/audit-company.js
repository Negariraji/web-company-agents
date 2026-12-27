#!/usr/bin/env node
// Lints the company itself: node tools/audit-company.js   (exit 1 on problems)
// Checks that agents, skills, ownership, evidence rules and policies agree with each other.
const fs = require("fs"), path = require("path"), cp = require("child_process");
const A = ".agents", bad = [], info = [];
const fm = f => (fs.readFileSync(f, "utf8").split("---")[1] || "");
const list = s => (s || "").split(",").map(x => x.trim().replace(/^"|"$/g, "")).filter(Boolean);
const agents = {};
for (const f of fs.readdirSync(`${A}/agents`).filter(f => f.endsWith(".md"))) { const h = fm(`${A}/agents/${f}`); const n = (h.match(/name: *(.+)/) || [])[1]; if (!n) { bad.push(`${f}: no name`); continue; } if (n + ".md" !== f) bad.push(`${f}: name "${n}" does not match the file name`);
  agents[n] = { skills: list((h.match(/skills: *\[(.*)\]/) || [])[1]), write: list((h.match(/write_paths: *\[(.*)\]/) || [])[1]), desc: (h.match(/description: *(.+)/) || [])[1] || "" }; }
const own = {}; for (const l of fs.readFileSync(`${A}/ownership.yaml`, "utf8").split("\n")) { const m = l.match(/^(\S.*?): \[(.*)\]\s*$/); if (m) own[m[1]] = list(m[2]); }
for (const [n, a] of Object.entries(agents)) {
  if (!a.desc) bad.push(`${n}: no description`);
  for (const s of a.skills) if (!fs.existsSync(`${A}/skills/${s}/SKILL.md`)) bad.push(`${n}: skill "${s}" does not exist`);
  for (const w of a.write) if (!(own[w] || []).includes(n)) bad.push(`${n}: write path ${w} is not in ownership.yaml for this agent`);
  if (!a.write.length) info.push(`${n}: no write paths (read-only agent)`);
}
for (const [g, ag] of Object.entries(own)) for (const x of ag) { if (!agents[x]) bad.push(`ownership.yaml: unknown agent ${x} for ${g}`); else if (g !== "docs/status/reports.md" && !agents[x].write.includes(g)) bad.push(`ownership.yaml: ${g} lists ${x} but the agent file does not`); }
// human-only files must not be matched by any rule
const rx = g => new RegExp("^" + g.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*\*/g, "\u0000").replace(/\*/g, "[^/]*").replace(/\u0000/g, ".*") + "$");
for (const f of ["specs/001-x/gates.yaml", ".agents/ownership.yaml", ".agents/autonomy-policy.yaml", ".agents/required-evidence.json", ".agents/approved-deps.json", ".agents/hooks/check-ownership.js", ".agents/agents/orchestrator.md", "AGENTS.md", ".github/CODEOWNERS", "tools/verify-evidence.js"]) { const top = Object.keys(own).filter(g => rx(g).test(f)).sort((x, y) => y.replace(/\*/g, "").length - x.replace(/\*/g, "").length)[0]; if (top && own[top].length) bad.push(`human-only file ${f} is owned by ${own[top].join(", ")} through rule ${top}; add a rule "${f}: []"`); }
// skills with scripts must say how to run them; evidence rules must point at real scripts
for (const s of fs.readdirSync(`${A}/skills`)) { const d = `${A}/skills/${s}`; if (!fs.existsSync(`${d}/SKILL.md`)) { bad.push(`skill ${s}: no SKILL.md`); continue; } const t = fs.readFileSync(`${d}/SKILL.md`, "utf8"); const h = fm(`${d}/SKILL.md`); if (!/name: *(.+)/.test(h) || (h.match(/name: *(.+)/)[1].trim() !== s)) bad.push(`skill ${s}: name in SKILL.md does not match the folder`); if (!/description:/.test(h)) bad.push(`skill ${s}: no description`);
  if (fs.existsSync(`${d}/scripts`) && !/## Run/.test(t)) bad.push(`skill ${s}: has scripts but no "Run" section`); }
const req = JSON.parse(fs.readFileSync(`${A}/required-evidence.json`, "utf8"));
for (const [n, rs] of Object.entries(req)) { if (!agents[n]) bad.push(`required-evidence: unknown agent ${n}`); for (const r of rs) { if (!fs.existsSync(`${A}/skills/${r.skill}/scripts/${r.script}`)) bad.push(`required-evidence: ${n} -> ${r.skill}/${r.script} does not exist`); if (agents[n] && !agents[n].skills.includes(r.skill)) bad.push(`required-evidence: ${n} must list the skill ${r.skill}`); } }
const sub = JSON.parse(fs.readFileSync(`${A}/subagents.json`, "utf8")).subagents || [];
for (const s of sub) { if (!agents[s.name]) bad.push(`subagents.json: unknown agent ${s.name}`); if (!fs.existsSync(s.definition_path || "")) bad.push(`subagents.json: ${s.name}: definition_path missing`); for (const k of s.relevant_skills || []) if (!fs.existsSync(`${A}/skills/${k}/SKILL.md`)) bad.push(`subagents.json: ${s.name}: skill ${k} does not exist`); }
for (const n of Object.keys(agents)) if (!sub.some(s => s.name === n)) bad.push(`subagents.json: agent ${n} is not registered`);
const orphans = fs.readdirSync(`${A}/skills`).filter(s => !Object.values(agents).some(a => a.skills.includes(s)) && !sub.some(x => (x.relevant_skills || []).includes(s)));
if (orphans.length) bad.push(`skills no agent uses: ${orphans.join(", ")}`);
for (const i of info) console.log("NOTE: " + i);
const sc = fs.readdirSync(`${A}/skills`).filter(s => fs.existsSync(`${A}/skills/${s}/scripts`)).length;
console.log(`agents ${Object.keys(agents).length}, skills ${fs.readdirSync(`${A}/skills`).length} (${sc} with scripts), ownership rules ${Object.keys(own).length}`);
if (bad.length) { console.error("COMPANY AUDIT FAILED:\n" + bad.join("\n")); process.exit(1); } console.log("OK: the company is consistent");
