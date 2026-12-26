// tools/orchestrator/board.js - reads and writes the task table in specs/NNN/tasks.md (book 2.9).
// Book columns: | ID | Task | Owner | Depends on | Group | Risk | Status |   Files come from the "Task details" lines:  T-001-02 Files: a, b
// Older tables with a "Files" column instead of "Risk" are still read (legacy = true).
const fs = require("fs");
const norm = s => s.toLowerCase().replace(/[^a-z]/g, "");
function loadBoard(path) {
  const text = fs.readFileSync(path, "utf8").split("\n"); let cols = null; const tasks = [], details = {};
  for (const line of text) {
    const m = line.match(/^\s*(T-\d+-\d+)\b.*?\bFiles:\s*(.+)$/);
    if (m && !line.trim().startsWith("|")) details[m[1]] = m[2].split(/[,\s]+/).filter(x => x && x !== "-");
  }
  for (const line of text) {
    if (!line.trim().startsWith("|")) continue;
    const c = line.split("|").slice(1, -1).map(s => s.trim());
    if (c[0] && /^id$/i.test(c[0])) { cols = c.map(norm); continue; }
    if (!cols || !/^T-\d+-\d+$/.test(c[0] || "")) continue;
    const get = (...names) => { for (const n of names) { const i = cols.indexOf(n); if (i >= 0) return c[i]; } return ""; };
    const list = v => (/^(none|-|)$/i.test(v) ? [] : v.split(/[,\s]+/).filter(Boolean));
    const legacy = cols.includes("files") && !cols.includes("risk");
    tasks.push({ id: c[0], title: get("task"), owner: get("owner", "owneragent"), dependsOn: list(get("dependson")), group: get("group"),
      riskTags: legacy ? [] : list(get("risk")), files: legacy ? list(get("files")) : (details[c[0]] || []), status: get("status"), attempts: 0, costUsd: 0, legacy });
  }
  return tasks;
}
// Only the Status cell of each row changes; the rest of the file (details, notes) stays as it is.
function saveBoard(path, tasks) {
  const lines = fs.readFileSync(path, "utf8").split("\n"); let cols = null;
  const out = lines.map(line => {
    if (!line.trim().startsWith("|")) return line;
    const c = line.split("|").slice(1, -1).map(s => s.trim());
    if (c[0] && /^id$/i.test(c[0])) { cols = c.map(norm); return line; }
    const t = cols && tasks.find(x => x.id === c[0]); if (!t) return line;
    c[cols.indexOf("status")] = t.status; return "| " + c.join(" | ") + " |";
  });
  fs.writeFileSync(path, out.join("\n"));
}
module.exports = { loadBoard, saveBoard };
