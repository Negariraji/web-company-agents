---
name: permission-matrix-tests
description: Test every role against every sensitive action. Use after authz changes.
---

1. Build the matrix: roles by actions.
2. Generate one test per cell.
3. Include no-login, other-tenant and removed-user cases.
4. Fail the build when a cell is missing.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> permission-matrix-tests check-matrix.js docs/security/permission-matrix.md
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: The matrix is complete and green.
Common mistakes: Testing only the admin.
