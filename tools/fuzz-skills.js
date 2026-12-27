#!/usr/bin/env node
// Runs every skill script with bad input (no arguments, a missing path, an empty file, broken JSON) and fails if any of them
// prints a stack trace or hangs. A script must either run or say clearly what is wrong (exit 2). Takes about a minute.
const fs = require("fs"), cp = require("child_process"), path = require("path"), os = require("os");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "fz-")); fs.writeFileSync(path.join(tmp, "empty.txt"), ""); fs.writeFileSync(path.join(tmp, "bad.json"), "{not json");
const cases = [["no arguments", []], ["missing path", [path.join(tmp, "nope")]], ["empty file", [path.join(tmp, "empty.txt")]], ["broken json", [path.join(tmp, "bad.json")]]];
const skip = /apply-preset|build-react-site|build-site|backup-data|smoke-check|make-packet|changelog|run-skill/; // these write files or need the network; they have their own tests
let bad = 0, runs = 0;
for (const s of fs.readdirSync(".agents/skills")) { const d = `.agents/skills/${s}/scripts`; if (!fs.existsSync(d)) continue;
  for (const f of fs.readdirSync(d).filter(x => x.endsWith(".js") && !skip.test(x))) for (const [name, args] of cases) {
    runs++; const r = cp.spawnSync(process.execPath, [path.resolve(d, f), ...args], { encoding: "utf8", timeout: 20000, cwd: tmp }), o = (r.stderr || "") + (r.stdout || "");
    if (r.status === null || /\n\s+at .*:\d+:\d+\)?/.test(o)) { bad++; console.log(`FAIL ${s}/${f} [${name}]: ${r.status === null ? "hung" : "stack trace"}`); } } }
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${runs} runs, ${bad} problem(s)`); process.exit(bad ? 1 : 0);
