#!/usr/bin/env node
// Writes a human approval into specs/NNN-*/gates.yaml. Called by .github/workflows/approve-gates.yml
// only after the workflow has checked WHO wrote the comment. Usage:
//   node tools/apply-approval.js <comment-text> <approver-name> <YYYY-MM-DD> <changed-file>...
// The comment must be exactly:  /approve G1 G2 G3   (any of G1..G6, each once)
// The changed files tell which feature the pull request is about: exactly one specs/NNN-*/ folder.
const fs = require("fs");
const [, , comment, who, date, ...files] = process.argv;
const fail = (m, c = 2) => { console.error("approval refused: " + m); process.exit(c); };
if (!comment || !who || !/^\d{4}-\d{2}-\d{2}$/.test(date || "")) fail("usage: apply-approval.js <comment> <name> <YYYY-MM-DD> <files...>");
if (!/^[A-Za-z0-9_-]{1,39}$/.test(who)) fail("approver name has unexpected characters");
const m = comment.trim().match(/^\/approve((?:[ \t]+G[1-6])+)$/);
if (!m) fail("the comment must be exactly '/approve' followed by gate names such as G1 G2 G3");
const gates = m[1].trim().split(/\s+/);
if (new Set(gates).size !== gates.length) fail("a gate is named twice");
const dirs = [...new Set(files.map(f => (f.match(/^specs\/(\d{3}-[^/]+)\//) || [])[1]).filter(d => d && d !== "000-template"))];
if (dirs.length !== 1) fail(`the pull request must change exactly one feature folder under specs/ (found ${dirs.length})`);
const file = `specs/${dirs[0]}/gates.yaml`;
if (!fs.existsSync(file)) fail(`${file} does not exist`);
let text = fs.readFileSync(file, "utf8");
for (const g of gates) {
  const rx = new RegExp(`^${g}:.*$`, "m");
  if (!rx.test(text)) fail(`${g} line not found in ${file}`);
  text = text.replace(rx, `${g}: { approved_by: ${who}, date: ${date} }`);
}
fs.writeFileSync(file, text);
console.log(`approved ${gates.join(", ")} in ${file} by ${who} on ${date}`);
