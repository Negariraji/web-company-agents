---
name: fail-first-proof
description: Prove a test can fail before trusting it. Use for each new test.
---

1. Write the test.
2. Run it against the missing or broken behaviour; it must fail for the right reason.
3. Implement or fix; it must pass.
4. Record both runs in the report.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> fail-first-proof trace.js specs/NNN/spec.md tests
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: Each test has a recorded failing run.
Common mistakes: Tests that pass on empty code.
