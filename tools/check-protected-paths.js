#!/usr/bin/env node
// CI. Agents work on branches named agent/<TASK>-<slug>. Such a branch may not change the files that decide whether the agents' work is accepted:
// gate approvals, the rules the agents run under, the CI itself and the checks. A human (any other branch name) can, and CODEOWNERS/branch protection then
// asks for review. Without this rule an agent could approve its own gate in the same pull request.
//   node tools/check-protected-paths.js
const cp = require("child_process");
const branch = process.env.GITHUB_HEAD_REF || process.env.BRANCH_NAME || cp.execSync("git rev-parse --abbrev-ref HEAD", { encoding: "utf8" }).trim();
if (!/^agent\//.test(branch)) { console.log(`branch "${branch}" is not an agent branch; nothing to check`); process.exit(0); }
const changed = cp.execSync("git diff --name-only origin/main", { encoding: "utf8" }).split("\n").filter(Boolean);
const protectedPaths = [/^specs\/[^/]+\/gates\.yaml$/, /^\.agents\/(approved-deps\.json|ownership\.yaml|autonomy-policy\.yaml|permissions\.json|required-evidence\.json|hooks\/)/, /^\.github\//, /^tools\/(check-|verify-|rerun-|run-skill)/, /^AGENTS\.md$/, /^docs\/branch-protection\.md$/];
const hit = changed.filter(f => protectedPaths.some(r => r.test(f)));
if (hit.length) { console.error(`Agent branch ${branch} changes protected files:\n  ` + hit.join("\n  ") + "\nOnly a human may change these (use a normal branch and a review). Stop."); process.exit(1); }
console.log(`agent branch ${branch}: no protected file changed`);
