---
name: test-integrity
description: Detect weakened, deleted or fake tests. Use in every review.
---

1. Diff test files: removed assertions, skipped tests, loosened matchers.
2. Check mocks do not hide the behaviour under test.
3. Check tests do not depend on time or randomness.
4. Any change to tests/e2e by a non-test agent is a blocker.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> test-integrity test-diff.js [baseRef]
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: Tests got stronger or equal, never weaker.
Common mistakes: Accepting "fixed the flaky test" by deleting it.
