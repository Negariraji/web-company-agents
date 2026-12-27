#!/usr/bin/env node
// test-integrity: node test-diff.js [baseRef=origin/main]   flags weakened tests in the diff
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const cp = require("child_process"); const base = process.argv[2] || "origin/main";
let d; try { d = cp.execSync(`git diff ${base} -U0 -- tests "*.test.*" "*.spec.*"`, { encoding: "utf8", maxBuffer: 1e8 }); } catch (e) { console.error("git diff failed: " + e.message.split("\n")[0]); process.exit(2); }
const out = []; let file = "";
for (const l of d.split("\n")) { if (l.startsWith("+++ ")) file = l.slice(6); else if (l.startsWith("-") && !l.startsWith("---") && /\b(expect|assert|toBe|toEqual|should)\b/.test(l)) out.push(`${file}: assertion removed or changed: ${l.slice(1).trim().slice(0, 80)}`); else if (l.startsWith("+") && /(\.skip\(|\bxit\(|\bxdescribe\(|\.only\(|test\.fixme|@ts-ignore|expect\(true\)\.toBe\(true\))/.test(l)) out.push(`${file}: ${l.slice(1).trim().slice(0, 80)} (skipped/focused/fake test)`); }
const lost = (d.match(/^-\s*(it|test)\(/gm) || []).length - (d.match(/^\+\s*(it|test)\(/gm) || []).length; if (lost > 0) out.push(`${lost} more test cases removed than added`);
if (out.length) { console.error(out.join("\n")); process.exit(1); } console.log("OK: tests did not get weaker");
