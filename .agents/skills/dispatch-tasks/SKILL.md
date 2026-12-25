---
name: dispatch-tasks
description: Assign ready tasks to owning agents and start parallel groups. Use after G3 and whenever a task is merged.
---

1. Read specs/NNN/tasks.md and .agents/ownership.yaml.
2. A task is ready when every dependency is merged and its group has started.
3. Check the owner may write every listed path; if not, send the task back to the Planner.
4. Start Group A first; start Group B only when A is merged; Group C last.
5. Give each agent only: the task row, the spec section, the contract, and file paths. Nothing else.
6. Set status to in_progress and record the start time and budget.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> dispatch-tasks next-tasks.js specs/NNN
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: No two running tasks edit the same file; each agent receives the minimum context.
Common mistakes: Starting B before A is merged; giving agents the whole repository history; letting the Orchestrator write the code itself.
