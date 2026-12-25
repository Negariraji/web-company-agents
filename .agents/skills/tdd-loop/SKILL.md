---
name: tdd-loop
description: Red-green-refactor steps for any implementation task in src/. Use for every task.
---

1. List test cases: happy path, each error, boundaries, permission negatives.
2. Write the tests; run them; confirm each fails for the right reason.
3. Write the smallest code that passes.
4. Refactor with tests green.
5. Run pnpm check and the task's tests.
6. Re-read the diff; remove debug code and unrelated edits.
7. Report tests added, commands run, results, and anything not verified.

Quality bar: Stop after 3 different failed attempts at the same failure and report. Never change a test to make it pass unless the task says the test is wrong. Never depend on real time or randomness in tests (use fake timers and seeds).
Common mistakes: Writing code before tests; weakening a failing test.
