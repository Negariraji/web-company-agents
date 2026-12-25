---
name: mutation-testing
description: Check that tests actually catch bugs. Use on critical logic (money, permissions).
---

1. Run a mutation tool on the module.
2. List surviving mutants.
3. Add tests that kill them.
4. Target a stated score for critical modules.

Quality bar: Surviving mutants are explained or killed.
Common mistakes: Using the score as a goal for non-critical code.
