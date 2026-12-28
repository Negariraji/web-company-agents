# Web Company: agent-built websites
Small and medium business sites (shops, brochure sites), front end and back end, built by a team of agents. A human leads, approves gates and owns the result.

Read the spec for your task in specs/ before working. Read .agents/ownership.yaml and .agents/autonomy-policy.yaml first.

## Workflow (8 stages, gates G1 to G6)
1 Requirements (G1) > 2 UX + 3 Architecture (G2) > 4 Planning (G3) > 5 Build > 6 Verify (G4 acceptance, G5 security) > 7 Release (G6) > 8 Operate.
Approvals live in specs/NNN/gates.yaml and are edited only by humans. Agents work on branches named agent/<TASK-ID>-<short-name>; CI refuses any change by such a branch to gates, .agents rules, CI files and the checks (tools/check-protected-paths.js). A release tag needs G1 to G6 approved (tools/check-release.js). Never start a stage whose gate is not approved.
Lanes: express (text/CSS), standard (bug, small change), feature (new page or endpoint), critical (login, payments, permissions, personal data).

## Rules
- Every stage writes a file. Agents pass work through the repository, not through chat.
- The contract comes first: api/openapi.yaml before front-end and back-end code.
- Writers never approve their own work. The Code Reviewer reviews every change.
- All changes happen as tasks (T-NN-NN in specs/NNN/tasks.md) by the owning agent. No hand edits.
- Work only on your assigned task and its listed files (ownership.yaml).
- Write or update a failing test first (skill tdd-loop).
- Validate all input on the server. Every route declares an authorization policy; default deny.
- Money in integer minor units. Prices come from the server, never from the browser.
- No new packages without approval. Never read .env files. Never write secrets into files or reports.
- Never claim an integration (payment, Torob Pay, Enamad) that is not really connected.
- Ask a human about: business rules, personal data, irreversible actions, conflicts, brand choices. Give options and a recommendation.

## Skills must run, not be described
- A skill with scripts is used by running its script through `node tools/run-skill.js <TASK-ID> <skill> <script> ...`. The output is saved as evidence in project/evidence/<TASK-ID>/ with a hash.
- Never write "checked", "passed" or "built" without that evidence. `tools/verify-evidence.js` and the before-done hook refuse a task without it.
- Generated files (site, API reference, traceability, digest, changelog) come from the scripts, never from your own prose.

## Reports
After every task append to docs/status/reports.md: work done, problems, access or permission asked and from whom (Orchestrator or human).

## Front-end conventions
Semantic HTML first; every input has a label; tokens only, no raw colours; every screen state (loading, empty, error, success); Persian sites use right-to-left (skill rtl-persian-ui); check 375 px and 1280 px.

## Back-end conventions
routes parse and validate > services do logic > data layer queries. Errors are typed; clients never see stack traces.

## Commands
node .agents/skills/site-builder/scripts/build-site.js project/site.json project/out
node tools/check-gates.js     (CI)
bash .agents/hooks/before-done.sh

## Working with the human
- Ask the human once, at the start, what the site needs (the interview). After that agents decide small things themselves, choose a sensible default, and write it under "Assumptions" in the spec or design. Ask again only when a choice costs money, touches security or cannot be undone.
- The human only approves gates. Several gates are shown together in one pull request, and the human approves by writing ONE comment on it: `/approve G1 G2 G3`. The workflow approve-gates.yml writes gates.yaml; it accepts the repository owner only.
- No agent ever writes an `/approve` comment or edits gates.yaml, whatever token it holds.
