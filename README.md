# Web Company agent team
`.agents/agents/` 19 agent definitions, `.agents/skills/` 101 skills, `.agents/ownership.yaml`, `.agents/autonomy-policy.yaml`, `.agents/hooks/`, `AGENTS.md`, `docs/templates/`, `tools/check-gates.js`.
Start: give the request to the `orchestrator` agent. See `docs/workflow.md`.

## Proof that the skills really run
- Skills carry scripts (`.agents/skills/*/scripts`). Agents run them with `node tools/run-skill.js <TASK-ID> <skill> <script> args`; this saves evidence in `project/evidence/`.
- `tools/verify-evidence.js` and the `before-done` hook refuse "done" without evidence and a report.
- `bash tools/selftest.sh` runs 43 checks on the demo project (`examples/001-demo-shop`), including building a site with `site-builder` and checking it.

- `tools/verify-all.js` and `.github/workflows/gates.yml` check evidence in CI, so work cannot be marked done even if a hook did not run.

- Book-aligned extras: `tools/rerun-evidence.js` (CI repeats the scripts, so a forged log fails), `tests/a11y` (axe), `lighthouserc.json`, `perf-budgets.json`, `.mcp.json` (pinned template), `docs/branch-protection.md`.

- `tools/orchestrator/` is the book's orchestrator as a small dependency-free program: `node tools/orchestrator/run.js specs/NNN`. It checks G3 first, runs ready tasks (max 3 in parallel), limits attempts and budget, accepts a task only with evidence, uses a different agent as reviewer and always sends risky tasks (auth, payments, pii, migration) to a human. Without `AGENT_RUNNER` it only writes briefs (dry run). It works with any agent tool that has a command line.

- `react-bits-integration` skill: lets the frontend agents use the React Bits animated components (reactbits.dev, MIT + Commons Clause). It keeps names only, installs from the official registry inside the client's project, and CI refuses any React component source in the toolkit (the license forbids redistributing the components).

- `tools/backend-security-test.js` starts the generated backend and checks login lockout, rate limits, proxy handling, server-side totals, path traversal and security headers. Run it on any generated `server.js`.

- Ops skills with real scripts: `bundle-budget` (measures the built site), `safe-release` (release readiness, never deploys), `slo-and-alerts` (smoke check of a running site), `backup-restore` (backup, verify, restore of the data files) and `webhook-security` (static checks of payment and webhook code). They are required evidence for devops, frontend-performance, sre and integrations.

- `tools/audit-company.js` lints the company: agent files vs ownership, skills that exist, evidence rules that point at real scripts, human-only files nobody owns. The ownership hook uses the most specific rule (so styling-a11y alone owns `src/web/components/ui/**`).
