# Tasks 001
| ID | Task | Owner agent | Depends on | Group | Files | Status |
|---|---|---|---|---|---|---|
| T-001-01 | Orders table migration | database | none | A | db/migrations/0001_orders.sql | merged |
| T-001-02 | Contract for POST /orders | web-architect | none | A | api/openapi.yaml | todo |
| T-001-03 | POST /orders endpoint | api-engineer | T-001-01 T-001-02 | B | src/api/routes/orders.ts | todo |
| T-001-04 | Checkout page | frontend-engineer | T-001-02 | B | src/web/app/checkout/page.tsx | todo |
| T-001-05 | Connect page to API, e2e | test-engineer | T-001-03 T-001-04 | C | tests/e2e/orders.spec.ts | todo |
