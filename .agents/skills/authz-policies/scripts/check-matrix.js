#!/usr/bin/env node
// permission-matrix-tests / authz-policies: node check-matrix.js docs/security/permission-matrix.md   every cell must be allow or deny
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const fs = require("fs"); const f = process.argv[2]; if (!f || !fs.existsSync(f)) { console.error("usage: check-matrix.js <permission-matrix.md>"); process.exit(2); }
const rows = fs.readFileSync(f, "utf8").split("\n").filter(l => l.trim().startsWith("|")).map(l => l.split("|").slice(1, -1).map(s => s.trim()));
if (rows.length < 3) { console.error("matrix needs a header, a separator and rows"); process.exit(1); }
const [head, , ...body] = rows, out = []; const roles = head.slice(1);
for (const r of body) r.slice(1).forEach((c, i) => { if (!/^(allow|deny)$/i.test(c)) out.push(`action "${r[0]}" / role "${roles[i]}": cell is "${c}" (must be allow or deny)`); });
if (!roles.some(r => /anonymous|guest|visitor/i.test(r))) out.push("no anonymous/visitor role in the matrix");
fs.mkdirSync("tests/security", { recursive: true });
const cases = body.flatMap(r => r.slice(1).map((c, i) => ({ action: r[0], role: roles[i], expect: c.toLowerCase() }))); fs.writeFileSync("tests/security/permission-matrix.cases.json", JSON.stringify(cases, null, 1));
console.log(`${cases.length} permission cases written to tests/security/permission-matrix.cases.json`); if (out.length) { console.error(out.join("\n")); process.exit(1); } console.log("OK");
