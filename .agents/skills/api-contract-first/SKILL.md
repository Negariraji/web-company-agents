---
name: api-contract-first
description: Write the API contract before any code. Use for every new endpoint.
---

1. List operations from the requirements.
2. Write each in api/openapi.yaml with parameters, request and response schemas, error responses and x-authz policy.
3. Define shared schemas once and reuse them.
4. Add examples; generate a mock server for the front end.
5. A human reviews at G2; after that, changes go through the Architect.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> api-contract-first check-contract.js api/openapi.yaml
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: Front end and back end can build in parallel from the file alone.
Common mistakes: Writing code first and the contract later; endpoints without an x-authz policy.
