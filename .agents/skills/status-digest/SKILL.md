---
name: status-digest
description: Produce the daily status digest. Use once per working day and before every gate.
---

1. Read the task board and docs/status/reports.md.
2. List Blocked and Failed items first, naming who must act.
3. Then Done, In review, Risks, next gate and expected date.
4. Add cost so far against budget.
5. Write to docs/status/YYYY-MM-DD.md and show it to the human.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> status-digest digest.js specs/NNN
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: Under 25 lines; every blocked item names an owner.
Common mistakes: Hiding failures at the bottom; reporting effort instead of results.
