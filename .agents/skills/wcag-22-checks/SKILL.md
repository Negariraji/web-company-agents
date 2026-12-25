---
name: wcag-22-checks
description: Check a screen against WCAG 2.2 AA. Use before every verification gate.
---

1. Contrast: text 4.5:1, large text and controls 3:1.
2. Keyboard: everything reachable and operable; visible focus; focus not hidden.
3. Names, roles and states for every control.
4. Target size at least 24 px (prefer 44).
5. Errors identified in text and suggested fixes.
6. Time limits can be extended; no content flashes.
7. Run axe on each state and record violations.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> wcag-22-checks html-check.js <file.html or folder> [--rtl]
    node tools/run-skill.js <TASK-ID> wcag-22-checks contrast.js "<fg hex>" "<bg hex>"   or   tokens.json
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: Zero serious axe violations; the manual keyboard pass is recorded.
Common mistakes: Trusting only automatic tools; hidden focus styles.
