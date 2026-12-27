#!/usr/bin/env node
// Before a file edit: node .agents/hooks/check-ownership.js <agent> <file>
// Blocks (exit 2) edits outside the agent's paths listed in .agents/ownership.yaml.
// When several rules match a file, the MOST SPECIFIC rule decides (like CODEOWNERS): src/web/components/ui/** belongs to styling-a11y only,
// even though src/web/** belongs to frontend-engineer. Files that no rule names (gates.yaml, ownership.yaml, hooks, policy) are human-only.
const fs = require("fs"), path = require("path");
const [, , agent, file] = process.argv;
if (!agent || !file) { console.error("usage: check-ownership.js <agent> <file>"); process.exit(1); }
const rx = g => new RegExp("^" + g.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*\*/g, "\u0000").replace(/\*/g, "[^/]*").replace(/\u0000/g, ".*") + "$");
// Resolve symlinks first: a link inside an allowed folder must not lead to a protected file (src/web/link -> specs/).
const real = p => { let rest = [], cur = path.resolve(p); while (!fs.existsSync(cur) && path.dirname(cur) !== cur) { rest.unshift(path.basename(cur)); cur = path.dirname(cur); } return path.join(fs.realpathSync(cur), ...rest); };
const rel = path.relative(fs.realpathSync(process.cwd()), real(file)).split(path.sep).join("/");
if (rel.startsWith("..")) { console.error(`Blocked: ${rel} is outside the project.`); process.exit(2); }
const rules = fs.readFileSync(path.join(__dirname, "..", "ownership.yaml"), "utf8").split("\n").map(l => l.match(/^(\S.*?): \[(.*)\]\s*$/)).filter(Boolean)
  .map(m => ({ glob: m[1], agents: m[2].split(",").map(s => s.trim()), weight: m[1].replace(/\*/g, "").length }));
const hit = rules.filter(r => rx(r.glob).test(rel)).sort((a, b) => b.weight - a.weight)[0];
if (!hit) { console.error(`Blocked: no agent owns ${rel}; it is for humans only (gates, policy, hooks, ownership).`); process.exit(2); }
if (!hit.agents.includes(agent)) { console.error(`Blocked: ${agent} may not edit ${rel}; it belongs to ${hit.agents.join(", ")}. Ask the Orchestrator to assign this to the owning agent.`); process.exit(2); }
