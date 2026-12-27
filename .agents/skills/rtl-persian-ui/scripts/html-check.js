#!/usr/bin/env node
// wcag-22-checks / semantic-html / rtl-persian-ui: node html-check.js <file.html|dir> [--rtl]   (exit 1 on findings)
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const fs = require("fs"), path = require("path");
const target = process.argv[2], rtl = process.argv.includes("--rtl");
if (!target) { console.error("usage: html-check.js <file|dir> [--rtl]"); process.exit(2); }
const files = []; (function walk(p) { if (fs.statSync(p).isDirectory()) fs.readdirSync(p).forEach(n => n !== "node_modules" && walk(path.join(p, n))); else if (/\.html?$/.test(p)) files.push(p); })(target);
if (!files.length) { console.error("NOTHING CHECKED: no .html files in " + target + " (a check that looked at nothing proves nothing)"); process.exit(1); }
const out = [];
for (const f of files) {
  const h = fs.readFileSync(f, "utf8"), add = m => out.push(`${f}: ${m}`);
  if (!/<html[^>]*\blang=/i.test(h)) add("missing lang attribute on <html>");
  if (rtl && !/<html[^>]*\bdir=["']rtl/i.test(h)) add("Persian page without dir=\"rtl\"");
  if (!/<meta[^>]+name=["']viewport/i.test(h)) add("missing viewport meta");
  if (!/<title>[^<]+<\/title>/i.test(h)) add("missing or empty <title>");
  for (const m of h.matchAll(/<img\b[^>]*>/gi)) if (!/\balt=/i.test(m[0]) && !/aria-hidden=["']true/.test(m[0])) add("img without alt: " + m[0].slice(0, 60));
  for (const m of h.matchAll(/<input\b[^>]*>/gi)) { const t = m[0]; if (/type=["'](hidden|submit|button)/i.test(t)) continue; const id = (t.match(/\bid=["']([^"']+)/) || [])[1]; if (!/aria-label(ledby)?=/i.test(t) && !(id && new RegExp(`<label[^>]*for=["']${id}["']`, "i").test(h))) add("input without label: " + t.slice(0, 60)); }
  for (const m of h.matchAll(/<(button|a)\b([^>]*)>([\s\S]*?)<\/\1>/gi)) if (!m[3].replace(/<[^>]+>/g, "").trim() && !/aria-label=/i.test(m[2]) && !/<img[^>]+alt=["'][^"']+/i.test(m[3])) add(`empty <${m[1]}> (no accessible name)`);
  const hs = [...h.matchAll(/<h([1-6])\b/gi)].map(m => +m[1]);
  if (hs.filter(x => x === 1).length > 1 && !/data-pg/.test(h)) add("more than one <h1>");
  for (let i = 1; i < hs.length; i++) if (hs[i] - hs[i - 1] > 1) { add(`heading level jumps from h${hs[i - 1]} to h${hs[i]}`); break; }
  for (const m of h.matchAll(/<a\b[^>]*target=["']_blank["'][^>]*>/gi)) if (!/rel=["'][^"']*noopener/.test(m[0])) add("target=_blank without rel=noopener");
  if (!/<main\b|role=["']main/i.test(h)) add("no <main> landmark");
  for (const m of h.matchAll(/\b(margin|padding)-(left|right)\s*:/gi)) { if (rtl) { add("physical CSS property " + m[0] + " (use logical properties)"); break; } }
}
console.log(`checked ${files.length} file(s)`); if (out.length) { console.error([...new Set(out)].join("\n")); process.exit(1); } console.log("OK");
