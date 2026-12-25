---
name: backend-review
description: Review back-end changes. Use for pull requests touching the API, data or jobs.
---

1. Validation on every input.
2. Authorization policy on every route; default deny.
3. Transactions where read-check-write happens.
4. Migration safety and rollback.
5. Errors safe; logs free of secrets.

Quality bar: Checklist C.8 complete.
Common mistakes: Checking happy path only.
