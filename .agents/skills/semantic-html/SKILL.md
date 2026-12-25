---
name: semantic-html
description: Use the right HTML element for the job. Use in every page.
---

1. Landmarks: header, nav, main, footer.
2. One h1; headings in order.
3. Buttons for actions, links for navigation.
4. Lists for lists, tables for data.
5. Images have alt text; decorative images have empty alt.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> semantic-html html-check.js <file.html or folder> [--rtl]
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: The page is understandable with CSS off.
Common mistakes: Divs with click handlers; skipped heading levels.
