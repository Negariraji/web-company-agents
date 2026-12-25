---
name: dependency-hygiene
description: Keep dependencies few, current and approved. Use whenever a package is added or updated.
---

1. Do not add a package without human approval (autonomy policy).
2. Prefer the standard library and existing packages.
3. Pin versions; commit the lock file.
4. Run the audit and record results.
5. Remove packages that are no longer used.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> dependency-hygiene check-deps.js [package.json]
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: The lock file changes only for approved reasons.
Common mistakes: Adding a package silently inside a feature task.
