#!/usr/bin/env node
// backup-restore: node backup-data.js backup <site-dir> <backup-dir>
//                 node backup-data.js verify <backup-dir>
//                 node backup-data.js restore <backup-dir> <site-dir>   (refuses to overwrite unless --force)
// Copies data/*.json into <backup-dir>/<timestamp>/ with a manifest of SHA-256 hashes. Orders contain phone numbers: keep backups private, never commit them.
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const [cmd, a1, a2] = process.argv.slice(2), force = process.argv.includes("--force"), sha = f => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const die = (m, c = 1) => { console.error(m); process.exit(c); };
const latest = d => { const s = fs.existsSync(d) ? fs.readdirSync(d).filter(x => /^\d{8}T\d{6}Z$/.test(x)).sort() : []; return s.length ? path.join(d, s[s.length - 1]) : null; };
if (cmd === "backup") {
  if (!a1 || !a2) die("usage: backup <site-dir> <backup-dir>", 2); const data = path.join(a1, "data"); if (!fs.existsSync(data)) die("no data folder in " + a1);
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, ""), dest = path.join(a2, stamp), files = fs.readdirSync(data).filter(f => f.endsWith(".json")); if (!files.length) die("no data files to back up");
  fs.mkdirSync(dest, { recursive: true }); const man = {};
  for (const f of files) { JSON.parse(fs.readFileSync(path.join(data, f), "utf8")); fs.copyFileSync(path.join(data, f), path.join(dest, f)); man[f] = sha(path.join(dest, f)); }
  fs.writeFileSync(path.join(dest, "manifest.json"), JSON.stringify({ at: new Date().toISOString(), files: man }, null, 1)); console.log(`backup written: ${dest} (${files.length} files)`);
} else if (cmd === "verify") {
  const d = a1 && (fs.existsSync(path.join(a1, "manifest.json")) ? a1 : latest(a1)); if (!d) die("no backup found in " + a1); const man = JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf8")), bad = [];
  for (const [f, h] of Object.entries(man.files)) { const p = path.join(d, f); if (!fs.existsSync(p)) { bad.push("missing " + f); continue; } if (sha(p) !== h) bad.push("changed " + f); try { JSON.parse(fs.readFileSync(p, "utf8")); } catch (e) { bad.push("not valid JSON " + f); } }
  if (bad.length) die("BACKUP BAD: " + bad.join("; ")); console.log(`OK: backup ${path.basename(d)} verified (${Object.keys(man.files).length} files)`);
} else if (cmd === "restore") {
  const d = a1 && (fs.existsSync(path.join(a1, "manifest.json")) ? a1 : latest(a1)); if (!d || !a2) die("usage: restore <backup-dir> <site-dir> [--force]", 2);
  const man = JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf8")), data = path.join(a2, "data"); fs.mkdirSync(data, { recursive: true });
  for (const f of Object.keys(man.files)) { if (fs.existsSync(path.join(data, f)) && !force) die(`${f} already exists in ${data}; stop the site, then use --force (a copy of the current file is kept as ${f}.before-restore)`); }
  for (const [f, h] of Object.entries(man.files)) { const t = path.join(data, f); if (fs.existsSync(t)) fs.copyFileSync(t, t + ".before-restore"); if (sha(path.join(d, f)) !== h) die("backup file changed: " + f); fs.copyFileSync(path.join(d, f), t); }
  console.log("restored from " + path.basename(d));
} else die("usage: backup-data.js backup|verify|restore ...", 2);
