#!/usr/bin/env node
// prepare-gate-packet: node make-packet.js G1 specs/NNN   -> writes specs/NNN/gate-packets/G1.md with evidence found on disk
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const fs = require("fs"), path = require("path");
const [, , gate, dir] = process.argv; if (!/^G[1-6]$/.test(gate || "") || !dir) { console.error("usage: make-packet.js G1..G6 specs/NNN"); process.exit(2); }
const need = { G1: ["spec.md"], G2: ["design.md", "../../api/openapi.yaml"], G3: ["tasks.md"], G4: ["../../reports/traceability.md"], G5: ["../../docs/security/threat-model.md"], G6: ["../../CHANGELOG.md"] }[gate];
const names = { G1: "Requirements", G2: "Design", G3: "Plan", G4: "Feature acceptance", G5: "Security", G6: "Release" };
const rec = { G1: "check-spec", G3: "check-groups", G4: "trace + tests", G5: "scan-unsafe + lint", G6: "gates G1-G5" };
const found = [], missing = [];
for (const n of need) (fs.existsSync(path.join(dir, n)) ? found : missing).push(path.normalize(path.join(dir, n)));
const gy = path.join(dir, "gates.yaml"), gt = fs.existsSync(gy) ? fs.readFileSync(gy, "utf8") : "";
const prior = Array.from({ length: Number(gate[1]) - 1 }, (_, i) => "G" + (i + 1)).filter(g => g !== "G2" || true).filter(g => !new RegExp("^" + g + ":\\s*\\{", "m").test(gt));
const ev = fs.existsSync("project/evidence") ? fs.readdirSync("project/evidence", { recursive: true }).filter(f => /\.txt$/.test(f)).slice(0, 30).map(f => "project/evidence/" + f) : [];
const t = `# ${gate} ${names[gate]} for spec ${path.basename(dir)}
Decision requested: approve ${names[gate].toLowerCase()} for ${path.basename(dir)}?
Recommendation: ${missing.length || prior.length ? "CHANGES NEEDED: " + [...missing.map(m => "missing " + m), ...prior.map(g => g + " not yet approved")].join("; ") : "approve (evidence present)"}
Questions for you: | question | options | recommendation |  (add from docs/status/reports.md open questions)
Evidence:
${found.map(f => "- " + f).join("\n") || "- none"}
${ev.map(f => "- " + f).join("\n")}
Risks and assumptions: (fill in from agent reports)
What the agents did not verify: (copy "Not verified" lines from reports)
Decision (human): ____   Name/date: ____
`;
fs.mkdirSync(path.join(dir, "gate-packets"), { recursive: true });
fs.writeFileSync(path.join(dir, "gate-packets", gate + ".md"), t); console.log(t);
process.exit(missing.length || prior.length ? 1 : 0);
