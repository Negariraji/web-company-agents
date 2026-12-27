---
name: bundle-budget
description: Set and enforce a size budget for scripts and styles. Use at project start and in CI.
---

1. Set a budget per page (for example under 170 KB script compressed).
2. Fail CI when exceeded.
3. Check what the biggest dependencies cost before adding one.
4. Split code per route; lazy-load heavy parts.

Quality bar: CI fails on a budget regression.
Common mistakes: Adding a library for one function.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> bundle-budget check-budget.js <built-public-folder>
It measures the real gzip sizes and fails when the budget is exceeded, when a page blocks rendering on another site, has no viewport or lang, or has an image without alt. Exit code 0 is required. Write the numbers (before and after) in your report.
