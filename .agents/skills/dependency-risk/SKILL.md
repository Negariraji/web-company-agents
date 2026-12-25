---
name: dependency-risk
description: Judge the risk of packages before and after adding them. Use for any dependency change.
---

1. Check maintenance, popularity, licence, install scripts.
2. Look for a smaller alternative or no dependency.
3. Pin versions; run the audit tool.
4. New packages need human approval.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> dependency-risk check-deps.js [package.json]
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: Every added package has a recorded reason.
Common mistakes: Adding packages to save ten lines.
