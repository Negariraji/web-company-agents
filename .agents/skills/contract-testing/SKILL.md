---
name: contract-testing
description: Prove the server matches api/openapi.yaml. Use after every endpoint change.
---

1. Generate tests from the contract.
2. Check responses against the schemas, including error responses.
3. Fail CI on drift.
4. Update the contract through the Architect, never silently.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> contract-testing check-contract.js api/openapi.yaml
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: Contract tests pass in CI.
Common mistakes: Editing the contract to fit the code.
