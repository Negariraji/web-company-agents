# Release checklist
Production deploys need the owner's approval (gate G6). Before asking:
1. `node tools/run-skill.js <TASK-ID> safe-release check-release-ready.js .` passes.
2. `node tools/run-skill.js <TASK-ID> bundle-budget check-budget.js project/out/public` passes.
3. A backup was made and verified (backup.md). Rollback steps are in rollback.md.
4. After the release: smoke check (`slo-and-alerts`), then watch the first orders.
The site is served over HTTPS only.
