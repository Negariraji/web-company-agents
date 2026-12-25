---
name: token-optimizer
description: Cut token and cost use without lowering quality. Use at the start of a project and when a budget warning appears.
---

1. Measure: list each agent's context size and number of retries per task.
2. Replace repeated instructions with skills and repeated generation with scripts or templates (for example the site-builder script).
3. Shrink context: give agents the task row, one spec section and file paths only.
4. Ask the human all questions in one batch.
5. Reuse generated files; edit data, then rebuild.
6. Write numbers before and after to docs/status/token-report.md.

Quality bar: Cost falls while tests, security checks and gates stay unchanged.
Common mistakes: Removing review or tests to save tokens; summarising away requirements.
