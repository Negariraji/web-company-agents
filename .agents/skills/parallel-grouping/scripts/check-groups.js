#!/usr/bin/env node
// parallel-grouping / task-decomposition: node check-groups.js specs/NNN/tasks.md
// Table: | ID | Task | Owner agent | Depends on | Group | Files | Status |
const fs = require("fs"), path = require("path");
const f = process.argv[2]; if (!f || !fs.existsSync(f)) { console.error("usage: check-groups.js <tasks.md>"); process.exit(2); }
const rows = fs.readFileSync(f, "utf8").split("\n").map(l => l.split("|").map(s => s.trim())).filter(c => /^T-\d+-\d+$/.test(c[1] || "")).map(c => ({ id: c[1], title: c[2], owner: c[3], deps: /^(none|-|)$/i.test(c[4]) ? [] : c[4].split(/[,\s]+/).filter(Boolean), group: c[5], files: c[6].split(/[,\s]+/).filter(x => x && x !== "-"), status: c[7] }));
const own = path.resolve(__dirname, "../../../ownership.yaml");
const owners = fs.existsSync(own) ? fs.readFileSync(own, "utf8").split("\n").map(l => l.match(/^(\S.*?): \[(.*)\]/)).filter(Boolean).map(m => ({ g: m[1], a: m[2].split(",").map(s => s.trim()) })) : [];
const rx = g => new RegExp("^" + g.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*\*/g, "\u0000").replace(/\*/g, "[^/]*").replace(/\u0000/g, ".*") + "$");
const out = [], ids = new Set(rows.map(r => r.id));
if (!rows.length) out.push("no task rows found");
for (const r of rows) {
  if (!r.files.length) out.push(`${r.id}: no files listed`);
  for (const d of r.deps) if (!ids.has(d)) out.push(`${r.id}: depends on unknown ${d}`);
  if (owners.length) for (const fl of r.files) if (!owners.some(o => o.a.includes(r.owner) && (rx(o.g).test(fl) || o.g === fl))) out.push(`${r.id}: ${r.owner} may not write ${fl} (ownership.yaml)`);
}
const seen = {}, visit = (id, st = []) => { if (st.includes(id)) { out.push("dependency cycle: " + [...st, id].join(" > ")); return; } if (seen[id]) return; seen[id] = 1; const r = rows.find(x => x.id === id); (r ? r.deps : []).forEach(d => visit(d, [...st, id])); };
rows.forEach(r => visit(r.id));
const order = { A: 0, B: 1, C: 2 };
for (const r of rows) for (const d of r.deps) { const p = rows.find(x => x.id === d); if (p && order[p.group] > order[r.group]) out.push(`${r.id} (group ${r.group}) depends on later group ${p.group} (${d})`); }
for (const g of ["A", "B", "C"]) { const m = {}; for (const r of rows.filter(x => x.group === g)) for (const fl of r.files) (m[fl] = m[fl] || []).push(r.id); for (const [fl, t] of Object.entries(m)) if (t.length > 1) out.push(`group ${g}: ${t.join(" and ")} both edit ${fl}`); }
console.log(`tasks: ${rows.length}`);
if (out.length) { console.error(out.join("\n")); process.exit(1); } console.log("OK");
