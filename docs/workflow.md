# Workflow and gates

| # | Stage | Lead agent | Output | Gate |
|---|---|---|---|---|
| 1 | Requirements | requirements-analyst | specs/NNN/spec.md | G1 Requirements approved |
| 2 | UX design | ux-designer | docs/ux/, prototypes/ | G2 Design approved (with stage 3) |
| 3 | Architecture | web-architect | design.md, api/openapi.yaml, ADRs | G2 |
| 4 | Planning | planner | specs/NNN/tasks.md | G3 Plan approved |
| 5 | Build | frontend-engineer, api-engineer, database, auth-engineer, integrations, styling-a11y | code and tests | pull request reviews |
| 6 | Verify | test-engineer, code-reviewer, security, frontend-performance, styling-a11y | test and scan reports | G4 Feature accepted, G5 Security signed off |
| 7 | Release | devops | pipeline run, release notes | G6 Release approved |
| 8 | Operate | sre, docs-writer | dashboards, alerts, docs | incident reviews |

| Gate | Approver | What to check | Time |
|---|---|---|---|
| G1 | Product owner | stories match real needs; acceptance criteria right for money, permissions, errors; nothing invented | 30-60 min |
| G2 | Product owner + tech lead | try the prototype on a phone; data model, API contract, auth design | 45-90 min |
| G3 | Tech lead | tasks small, risky work early, review load realistic | 10-20 min |
| G4 | Product owner | use the feature on the preview site: main path and one error path | 30 min |
| G5 | Security owner | new endpoints and data reviewed; no open high findings | 30 min |
| G6 | Tech lead | right time, rollback ready, people informed | 10 min |

Lanes: express (build, verify, release; auto-merge if checks pass), standard (short spec, build, verify, release; one approval), feature (all eight stages, G1-G6), critical (all eight, all gates, security owner on every change).
Task states: todo > in_progress > in_review > changes_requested > in_review > merged; blocked.
Parallel groups: A foundations (migration, schemas, contract) > B parallel (API and page against a mock) > C integration (connect, end-to-end test, flag).
For a small client site the "human approvers" can be one person per role (the student acts as product owner and tech lead); the gates still have to be recorded.
