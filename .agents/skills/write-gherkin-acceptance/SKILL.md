---
name: write-gherkin-acceptance
description: Write Given/When/Then acceptance scenarios tagged with requirement IDs. Use for every Must requirement.
---

1. One scenario per behaviour; tag it with the REQ ID.
2. Write the main path, then each failure, boundary and permission case.
3. Use concrete values (a price, a quantity), never "some".
4. Keep each scenario under ten lines.
5. Check every requirement has at least one scenario.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> write-gherkin-acceptance check-spec.js specs/NNN/spec.md
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: A tester who never saw the spec can run each scenario.
Common mistakes: Only happy paths; vague Then steps; scenarios testing the UI layout rather than behaviour.
