#!/usr/bin/env node
// safe-migrations / relational-modelling: node lint-migration.js db/migrations/0007_x.sql   (exit 1 on findings)
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const fs = require("fs"); const f = process.argv[2]; if (!f || !fs.existsSync(f)) { console.error("usage: lint-migration.js <file.sql>"); process.exit(2); }
const t = fs.readFileSync(f, "utf8"), out = [], u = t.toUpperCase();
if (!/--\s*DOWN|-- ?ROLLBACK|^-- down/im.test(t)) out.push("no down/rollback section (add a '-- DOWN' block)");
if (/DROP\s+(TABLE|COLUMN)/.test(u)) out.push("DROP TABLE/COLUMN: destructive; split into a later release and get human approval");
if (/ALTER TABLE[\s\S]*ADD COLUMN[^;]*NOT NULL(?![^;]*DEFAULT)/.test(u)) out.push("ADD COLUMN ... NOT NULL without DEFAULT: add nullable, backfill, then constrain");
if (/CREATE INDEX(?!\s+CONCURRENTLY)/.test(u)) out.push("CREATE INDEX without CONCURRENTLY can lock the table");
if (/\b(FLOAT|REAL|DOUBLE)\b[^;]*\b(PRICE|AMOUNT|TOTAL|MONEY)|\b(PRICE|AMOUNT|TOTAL|MONEY)\w*\s+(FLOAT|REAL|DOUBLE)/.test(u)) out.push("money stored as floating point (use integer minor units)");
if (/UPDATE\s+\w+\s+SET[^;]*;/.test(u) && !/WHERE/.test(u)) out.push("UPDATE without WHERE");
if (out.length) { console.error(out.join("\n")); process.exit(1); } console.log("OK: migration lint passed (a human must still approve every migration)");
