---
name: authz-policies
description: Add or change permission checks for API routes. Use whenever a route reads or changes data that belongs to a user or club.
---

1. Find the policy name in api/openapi.yaml (x-authz). Missing? Stop and ask the Architect.
2. Implement it in src/api/authz/policies.ts as (actor, resource) => boolean. Default deny.
3. Load the object first, then call authorize(policy, req.user, object).
4. Return 404 when the user may not know the object exists.
5. Add a test for every role in docs/security/permission-matrix.md, including other-club admins.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> authz-policies check-matrix.js docs/security/permission-matrix.md
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: Every route has a named policy and a negative test.
Common mistakes: Checking login only; forgetting export/bulk endpoints; trusting IDs from the client.
