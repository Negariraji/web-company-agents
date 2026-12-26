# Tasks 002
| ID | Task | Owner | Depends on | Group | Risk | Status |
|---|---|---|---|---|---|---|
| T-002-01 | Write the contract for the waitlist | web-architect | none | A | none | todo |
| T-002-02 | Join-waitlist endpoint | api-engineer | T-002-01 | B | pii | todo |
| T-002-03 | Waitlist page | frontend-engineer | T-002-01 | B | none | todo |
| T-002-04 | Connect the page to the API | frontend-engineer | T-002-02, T-002-03 | C | none | todo |
| T-002-05 | End-to-end tests for REQ-002-01 | test-engineer | T-002-04 | D | none | todo |

## Task details
T-002-01 Files: api/openapi.yaml
T-002-02 Files: src/api/routes/waitlist.ts
T-002-03 Files: src/web/app/waitlist/page.tsx
T-002-04 Files: src/web/app/waitlist/client.ts
T-002-05 Files: tests/e2e/waitlist.spec.ts
