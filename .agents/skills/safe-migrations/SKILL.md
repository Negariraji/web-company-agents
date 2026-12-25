---
name: safe-migrations
description: Write reversible, low-risk migrations. Use for every schema change.
---

1. One change per migration; include a down step.
2. Add columns nullable, backfill, then add constraints.
3. Note locking and data volume.
4. Test on a copy with realistic size.
5. A human approves every migration.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> safe-migrations lint-migration.js db/migrations/<file>.sql
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: Rollback is tested.
Common mistakes: Dropping columns in the same release that stops using them.
