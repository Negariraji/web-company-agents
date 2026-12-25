#!/usr/bin/env node
// status-digest: node digest.js specs/NNN  -> docs/status/YYYY-MM-DD.md (blocked and failed first)
const fs = require("fs"), path = require("path");
const dir = process.argv[2]; if (!dir) { console.error("usage: digest.js specs/NNN"); process.exit(2); }
const rows = fs.readFileSync(path.join(dir, "tasks.md"), "utf8").split("\n").map(l => l.split("|").map(s => s.trim())).filter(c => /^T-\d+-\d+$/.test(c[1] || "")).map(c => ({ id: c[1], title: c[2], owner: c[3], status: c[7] }));
const by = s => rows.filter(r => r.status === s), fmt = a => a.map(r => `${r.id} ${r.title} (${r.owner})`).join("; ") || "none";
const gy = path.join(dir, "gates.yaml"), gt = fs.existsSync(gy) ? fs.readFileSync(gy, "utf8") : "";
const next = ["G1", "G2", "G3", "G4", "G5", "G6"].find(g => !new RegExp("^" + g + ":\\s*\\{", "m").test(gt)) || "all approved";
let cost = "n/a"; try { const b = JSON.parse(fs.readFileSync("project/budget.json", "utf8")); cost = `${b.spent.toFixed(2)} of ${b.limit} USD`; } catch (e) {}
const d = new Date().toISOString().slice(0, 10);
const t = `## ${path.basename(dir)} - ${d}\nBlocked (${by("blocked").length}): ${fmt(by("blocked"))}\nChanges requested (${by("changes_requested").length}): ${fmt(by("changes_requested"))}\nIn review (${by("in_review").length}): ${fmt(by("in_review"))}\nIn progress (${by("in_progress").length}): ${fmt(by("in_progress"))}\nDone (${by("merged").length} of ${rows.length}): ${rows.filter(r => r.status === "merged").map(r => r.id).join(", ") || "none"}\nNext gate: ${next}\nCost so far: ${cost}\n`;
fs.mkdirSync("docs/status", { recursive: true }); fs.writeFileSync(`docs/status/${d}.md`, t); console.log(t);
