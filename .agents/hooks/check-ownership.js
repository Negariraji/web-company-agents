#!/usr/bin/env node
// Before a file edit: node .agents/hooks/check-ownership.js <agent> <file>
// Blocks (exit 2) edits outside the agent's paths listed in .agents/ownership.yaml.
const fs = require("fs"), path = require("path");
const [, , agent, file] = process.argv;
if (!agent || !file) { console.error("usage: check-ownership.js <agent> <file>"); process.exit(1); }
const rx = g => new RegExp("^" + g.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*\*/g, "\u0000").replace(/\*/g, "[^/]*").replace(/\u0000/g, ".*") + "$");
const rel = path.relative(process.cwd(), path.resolve(file)).split(path.sep).join("/");
const rules = fs.readFileSync(path.join(__dirname, "..", "ownership.yaml"), "utf8").split("\n").map(l => l.match(/^(\S.*?): \[(.*)\]\s*$/)).filter(Boolean)
  .map(m => ({ glob: m[1], agents: m[2].split(",").map(s => s.trim()) }));
const ok = rules.some(r => r.agents.includes(agent) && rx(r.glob).test(rel));
if (!ok) { console.error(`Blocked: ${agent} may not edit ${rel}. Ask the Orchestrator to assign this to the owning agent.`); process.exit(2); }
