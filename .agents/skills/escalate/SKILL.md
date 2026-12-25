---
name: escalate
description: Stop and report when a check fails 3 times, agents disagree twice, or a human decision is needed. Use whenever work cannot safely continue.
---

1. Stop all related work.
2. Write: what was tried (3 attempts at most), what fails, the exact error, your hypothesis.
3. State the decision needed and two options with a recommendation.
4. Notify the human and set the task to blocked.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> escalate budget.js check <taskId>   (also: init <limitUsd>, record <taskId> <costUsd>)
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: The human can act in one reading without asking you anything.
Common mistakes: Another silent retry; a vague "it doesn't work".
