---
name: changelog
description: Keep a human-readable list of changes per release. Use at every release.
---

1. Group by added, changed, fixed, security.
2. Write in user terms.
3. Link the task or requirement.
4. Record which agent did the change.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> changelog changelog.js 
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: A client can read it without developer help.
Common mistakes: Dumping commit messages.
