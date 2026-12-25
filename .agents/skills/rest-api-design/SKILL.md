---
name: rest-api-design
description: Design consistent REST endpoints. Use for new or changed endpoints.
---

1. Nouns for resources, verbs by method.
2. Correct status codes; consistent error body.
3. Pagination, filtering and sorting defined up front.
4. Idempotent where it matters (PUT, DELETE, payments).
5. Version only when breaking.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> rest-api-design check-contract.js api/openapi.yaml
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: The endpoint matches the contract exactly.
Common mistakes: Verbs in paths; always returning 200.
