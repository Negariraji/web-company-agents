# Tasks 001
| ID | Task | Owner agent | Depends on | Group | Files | Status |
|---|---|---|---|---|---|---|
| T-001-01 | Choose template and features, write the site content | frontend-engineer | none | A | project/site.json | in_review |
| T-001-02 | Generate the site and back end with site-builder | frontend-engineer | T-001-01 | B | project/out/public/index.html project/out/server.js | in_review |
| T-001-03 | End-to-end tests for orders and admin denial | test-engineer | T-001-02 | C | tests/e2e/orders.spec.ts | in_review |
| T-001-04 | Security review and permission matrix | security | T-001-02 | C | docs/security/permission-matrix.md | in_review |
| T-001-05 | Owner guide for running and operating the site | docs-writer | T-001-02 | C | docs/dev/owner-guide.md | in_review |
