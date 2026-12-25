---
name: manage-budget
description: Track time, tokens and cost per task; warn at 80 percent, stop at 100 percent. Use on every task.
---

1. Read max_cost_usd_per_task and max_attempts from .agents/autonomy-policy.yaml.
2. Record cost and attempts after each agent result.
3. At 80 percent warn the human in the digest.
4. At 100 percent stop the task and escalate.
5. Suggest cheaper options first: smaller scope, template instead of generation, reuse of existing files.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> manage-budget budget.js check <taskId>   (also: init <limitUsd>, record <taskId> <costUsd>)
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: No task exceeds its budget without a human decision.
Common mistakes: Retrying the same failing step to "finish" a task.
