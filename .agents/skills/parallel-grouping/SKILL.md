---
name: parallel-grouping
description: Mark which tasks may run at the same time without editing the same files. Use at planning.
---

1. Read ownership.yaml; list the files each task touches.
2. Put tasks with disjoint files in one group.
3. Two tasks in the same group may never edit the same file.
4. Note each group's start condition (dependencies merged).

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> parallel-grouping check-groups.js specs/NNN/tasks.md
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: A file overlap check passes for every group.
Common mistakes: Parallel tasks both editing one shared component.
