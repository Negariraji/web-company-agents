#!/usr/bin/env node
// bundle-budget / core-web-vitals: node check-budget.js <public-dir> [--js 170] [--css 40] [--font 150] [--total 500] [--html 120]
// Real measurements of the built site (gzip sizes in KB), plus problems that slow a page down. Exit 1 if a budget is exceeded or a page has a blocking problem.
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const fs = require("fs"), path = require("path"), zlib = require("zlib");
const a = process.argv.slice(2), dir = a.find(x => !x.startsWith("--") && !/^\d+$/.test(x)) || "public";
const opt = (n, d) => { const i = a.indexOf("--" + n); return i >= 0 ? Number(a[i + 1]) : d; };
const B = { js: opt("js", 170), css: opt("css", 40), font: opt("font", 150), html: opt("html", 120), total: opt("total", 500) };
if (!fs.existsSync(dir)) { console.error("folder not found: " + dir); process.exit(2); }
const files = []; (function walk(p) { for (const n of fs.readdirSync(p)) { const q = path.join(p, n), s = fs.statSync(q); s.isDirectory() ? walk(q) : files.push(q); } })(dir);
if (!files.some(f => f.endsWith(".html"))) { console.error("NOTHING MEASURED: no .html file in " + dir + " (a check that looked at nothing proves nothing)"); process.exit(1); }
const kb = b => Math.round(b / 102.4) / 10, gz = f => zlib.gzipSync(fs.readFileSync(f)).length;
const sum = { js: 0, css: 0, font: 0, html: 0, img: 0, other: 0 };
for (const f of files) { const e = path.extname(f).toLowerCase(), s = (e === ".woff2" || e === ".woff" || e === ".ttf") ? fs.statSync(f).size : gz(f); // fonts are already compressed
  const k = /\.m?js$/.test(e) ? "js" : e === ".css" ? "css" : /\.(woff2?|ttf)$/.test(e) ? "font" : e === ".html" ? "html" : /\.(png|jpe?g|webp|avif|gif|svg)$/.test(e) ? "img" : "other"; sum[k] += s; }
const total = Object.values(sum).reduce((x, y) => x + y, 0), bad = [], warn = [];
for (const k of ["js", "css", "font", "html"]) if (kb(sum[k]) > B[k]) bad.push(`${k} is ${kb(sum[k])} KB (gzip), budget ${B[k]} KB`);
if (kb(total) > B.total) bad.push(`total is ${kb(total)} KB, budget ${B.total} KB`);
for (const f of files.filter(f => f.endsWith(".html"))) {
  const h = fs.readFileSync(f, "utf8"), rel = path.relative(dir, f);
  if (!/<meta[^>]+name=["']viewport/i.test(h)) bad.push(`${rel}: no viewport meta tag`);
  if (!/<html[^>]+lang=/i.test(h)) bad.push(`${rel}: <html> has no lang`);
  const hosts = [...new Set([...h.matchAll(/(?:src|href)=["']https?:\/\/([^/"']+)/gi)].map(m => m[1]))].filter(x => !/^(localhost|127\.0\.0\.1)$/.test(x));
  if (hosts.length) warn.push(`${rel}: requests to other sites (${hosts.join(", ")}) - slower, can be blocked, shares visitors' addresses`);
  if (/<link[^>]+rel=["']stylesheet["'][^>]+href=["']https?:/i.test(h)) bad.push(`${rel}: render-blocking stylesheet from another site`);
  for (const m of h.matchAll(/<img\b[^>]*>/gi)) { if (!/\bwidth=/i.test(m[0]) || !/\bheight=/i.test(m[0])) warn.push(`${rel}: <img> without width and height (layout shift): ${m[0].slice(0, 60)}`); if (!/\balt=/i.test(m[0])) bad.push(`${rel}: <img> without alt`); }
  const big = [...h.matchAll(/data:image\/[a-z+]+;base64,([A-Za-z0-9+/=]+)/g)].filter(m => m[1].length * 0.75 > 100 * 1024).length;
  if (big) bad.push(`${rel}: ${big} inline image(s) over 100 KB; move them to files`);
}
console.log(JSON.stringify({ folder: dir, gzipKB: Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, kb(v)])), totalKB: kb(total), budgetKB: B, warnings: warn }, null, 1));
if (bad.length) { console.error("BUDGET/PROBLEMS:\n" + bad.join("\n")); process.exit(1); } console.log("OK: inside the budget");
