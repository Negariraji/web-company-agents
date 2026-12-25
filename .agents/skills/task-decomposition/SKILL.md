---
name: task-decomposition
description: Split an approved design into small tasks of at most one pull request each. Use at the planning stage.
---

1. Walk the design: migrations, schemas, contract operations, endpoints, pages, tests, release.
2. Make each task changeable in at most 400 lines and verifiable alone.
3. Give every task an ID, owner, files, dependencies, risk tags and a done-when line.
4. Aim for 20 to 30 tasks for a feature.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> task-decomposition check-groups.js specs/NNN/tasks.md
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: Every task has one owner and a clear test.
Common mistakes: Tasks like "build the backend"; tasks without a done-when.
