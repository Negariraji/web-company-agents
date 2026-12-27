#!/usr/bin/env node
// safe-release / ci-pipeline / supply-chain-ci: node check-release-ready.js [repo-root]   (exit 1 if something blocks a release)
// Deterministic checks on the repository. It never deploys anything.
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const fs = require("fs"), path = require("path"), cp = require("child_process");
const root = path.resolve(process.argv[2] || "."), R = f => path.join(root, f), has = f => fs.existsSync(R(f)), read = f => has(f) ? fs.readFileSync(R(f), "utf8") : "";
const bad = [], note = [];
const wf = has(".github/workflows") ? fs.readdirSync(R(".github/workflows")).filter(f => /\.ya?ml$/.test(f)).map(f => read(".github/workflows/" + f)).join("\n") : "";
if (!wf) bad.push("no CI workflow in .github/workflows");
else { if (!/selftest|npm (run )?test|playwright|node --test/i.test(wf)) bad.push("CI does not run any tests"); if (!/pull_request/.test(wf)) bad.push("CI does not run on pull requests"); }
const gi = read(".gitignore");
for (const p of [".env", "node_modules"]) if (!gi.includes(p)) bad.push(`.gitignore does not list ${p}`);
if (!/data\/.*\.json|orders\.json/.test(gi) && has("project/out")) bad.push(".gitignore does not protect customer data files (data/*.json)");
try { const tracked = cp.execSync("git ls-files", { cwd: root, encoding: "utf8" }).split("\n"); const env = tracked.filter(f => /(^|\/)\.env(\.|$)/.test(f) && !/\.example$/.test(f)); if (env.length) bad.push("secret files are tracked by git: " + env.join(", ")); } catch (e) { note.push("not a git repository; tracked-file check skipped"); }
const rb = ["docs/runbooks/rollback.md", "docs/runbooks/release.md", "infra/rollback.md"].find(has);
if (!rb) bad.push("no rollback instructions (docs/runbooks/rollback.md): a release needs a written way back");
else if (!/(\d\.|-\s).*(rollback|revert|restore|برگردان)/i.test(read(rb))) bad.push(rb + " has no concrete steps");
if (!has("docs/runbooks/backup.md") && !/backup|پشتیبان/i.test(read("README.md") + read("docs/dev/owner-guide.md"))) bad.push("no backup instructions in the runbooks or the owner guide");
if (!/https|HTTPS|TLS/.test((has("docs/runbooks") ? fs.readdirSync(R("docs/runbooks")).map(f => read("docs/runbooks/" + f)).join("\n") : "") + read("infra/rollback.md") + read("docs/dev/owner-guide.md") + read("README.md"))) bad.push("nothing says the site must run behind HTTPS");
const lock = ["package-lock.json", "project/out/package-lock.json", "pnpm-lock.yaml", "yarn.lock"].some(has), pkgs = has("package.json") && Object.keys(JSON.parse(read("package.json")).dependencies || {}).length;
if (pkgs && !lock) bad.push("dependencies are declared but there is no lockfile");
if (has("specs")) for (const d of fs.readdirSync(R("specs")).filter(d => /^\d+/.test(d))) { const g = read(`specs/${d}/gates.yaml`); if (g && !/G6:\s*\S+.*\S/.test(g.replace(/G6:\s*null/, ""))) note.push(`${d}: G6 (release) is not approved yet; a human must approve it before production`); }
for (const n of note) console.log("NOTE: " + n);
if (bad.length) { console.error("NOT READY TO RELEASE:\n" + bad.join("\n")); process.exit(1); } console.log("OK: release checks pass (production deploy still needs human approval)");
