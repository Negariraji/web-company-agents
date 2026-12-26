# Changelog
(Each entry: date, task ID, agent, what changed, why.)

## Compiled from agent reports
- 2026-12-26 06:50 spec 001 (requirements-analyst): wrote specs/001-online-ordering/spec.md (5 requirements in EARS form, 5 Gherkin scenarios, each tagged with its REQ id).
- 2026-12-26 06:52 design 001 (web-architect): wrote specs/001-online-ordering/design.md: generated single-page site, two API operations with their access policy, JSON files instead of a database, threats and ADR-001.
- 2026-12-26 06:55 tasks 001 (planner): wrote specs/001-online-ordering/tasks.md: 5 tasks in 3 groups (A, B, C). No two tasks in a group share a file.
- 2026-12-26 06:58 lane and gate packets 001 (orchestrator): classified the work: lane critical (tag pii: phone numbers). Generated the G1 gate packet (docs/gates/001-G1-requirements.md). Packets for G2 and G3 were refused by the script because the earlier gates are not approved, as intended.
- 2026-12-26 15:00 contract 001 (web-architect): the G2 packet said "missing api/openapi.yaml", so I wrote api/openapi.yaml (POST /api/orders public, GET /api/admin/data admin-only) before the human approves the design. I also corrected design.md: the admin route is /api/admin/data, not /api/admin.
-   (frontend-engineer - T-001-01, T-001-02 - 2026-12-26 15:20): wrote project/site.json (template soft, pages shop/about/contact, features cart and search, four sample products with "[قیمت]" as price because no real prices exist) and built the site and back end with the site-builder skill into project/out. I did not hand-edit any generated file.
- 2026-12-26 16:10 T-001-03 (test-engineer): wrote tests/e2e/orders.spec.ts (4 tests, one per scenario REQ-001-01 to -04, tagged with the requirement id). REQ-001-05 is covered by tests/a11y/page.a11y.spec.ts, which I tagged @REQ-001-05. Ran all 6 tests in real Chrome against the built site: 6 passed. No test was skipped or weakened.
- 2026-12-26 16:20 T-001-04 (security): wrote docs/security/permission-matrix.md (5 actions x 3 roles) and checked the generated site. Found and fixed: orders.json and messages.json (customer phone numbers) could have been committed by accident; added both to .gitignore.
- 2026-12-26 16:30 T-001-05 (docs-writer): wrote docs/dev/owner-guide.md (Persian: how to run, passwords, personal data, HTTPS, how to change the site), generated docs/dev/api-reference.md from api/openapi.yaml and compiled CHANGELOG.md from the agent reports.
