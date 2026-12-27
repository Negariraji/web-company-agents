#!/usr/bin/env node
// design-tokens / wcag-22-checks: node contrast.js "#222" "#fff" [--large]  |  node contrast.js tokens.json   (pairs: [{"fg":"#..","bg":"#..","name":".."}])
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const fs = require("fs");
const lum = h => { h = h.replace("#", ""); if (h.length === 3) h = [...h].map(c => c + c).join(""); const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const a = process.argv[2]; if (!a) { console.error("usage: contrast.js <fg> <bg> | tokens.json"); process.exit(2); }
let pairs = fs.existsSync(a) ? JSON.parse(fs.readFileSync(a, "utf8")) : [{ fg: a, bg: process.argv[3], large: process.argv.includes("--large"), name: "pair" }];
let bad = 0; for (const p of pairs) { const r = ratio(p.fg, p.bg), need = p.large ? 3 : 4.5, ok = r >= need; if (!ok) bad++; console.log(`${ok ? "PASS" : "FAIL"} ${p.name || ""} ${p.fg} on ${p.bg}: ${r.toFixed(2)} (need ${need})`); }
process.exit(bad ? 1 : 0);
