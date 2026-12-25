#!/usr/bin/env node
// Runs a skill script and records tamper-evident evidence.
// node tools/run-skill.js <TASK-ID> <skill> <script> [args...]
const fs = require("fs"), path = require("path"), cp = require("child_process"), crypto = require("crypto");
const [, , task, skill, script, ...args] = process.argv;
if (!task || !skill || !script) { console.error("usage: run-skill.js <TASK-ID> <skill> <script> [args...]"); process.exit(2); }
const file = path.join(".agents", "skills", skill, "scripts", script);
if (!fs.existsSync(file)) { console.error(`No such skill script: ${file}`); process.exit(2); }
const r = cp.spawnSync("node", [file, ...args], { encoding: "utf8", maxBuffer: 1e8 });
const body = `$ node ${file} ${args.join(" ")}\nexit: ${r.status}\n--- stdout\n${r.stdout}\n--- stderr\n${r.stderr}\n`;
const hash = crypto.createHash("sha256").update(body).digest("hex");
const dir = path.join("project", "evidence", task); fs.mkdirSync(dir, { recursive: true });
const name = `${skill}__${script}.txt`; fs.writeFileSync(path.join(dir, name), body);
fs.appendFileSync(path.join("project", "evidence", "log.jsonl"), JSON.stringify({ task, skill, script, args, exit: r.status, sha256: hash, at: new Date().toISOString(), agent: process.env.AGENT || "" }) + "\n");
process.stdout.write(r.stdout); process.stderr.write(r.stderr);
console.error(`evidence: ${path.join(dir, name)} (exit ${r.status})`);
process.exit(r.status === null ? 1 : r.status);
