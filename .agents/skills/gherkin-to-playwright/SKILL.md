---
name: gherkin-to-playwright
description: Turn acceptance scenarios into end-to-end browser tests. Use for every Must scenario.
---

1. One test per scenario; name it with the REQ ID.
2. Given: seed data via API or fixtures, not clicks.
3. When and Then: user-visible actions and results.
4. Run at 375 px and 1280 px for key flows.
5. Save to tests/e2e/.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> gherkin-to-playwright trace.js specs/NNN/spec.md tests
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: The test fails when the feature is broken.
Common mistakes: Testing implementation details; shared state between tests.
