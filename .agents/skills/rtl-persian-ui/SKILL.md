---
name: rtl-persian-ui
description: Build and check right-to-left Persian interfaces. Use for any Persian site or screen.
---

1. Set dir="rtl" and lang="fa" on the root.
2. Use logical CSS properties (margin-inline-start, padding-inline) instead of left and right.
3. Mirror directional icons (arrows, back); keep numbers, phone numbers and Latin brand names left-to-right inside text.
4. Choose a Persian-capable font with fallbacks; test line height for Persian text.
5. Format prices with thousands separators and the currency (Toman or Rial) consistently.
6. Check forms, tables and navigation with real Persian text.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> rtl-persian-ui html-check.js <file.html or folder> [--rtl]
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: No mirrored-layout bugs; text is not clipped; digits and currency are consistent.
Common mistakes: Using left/right in CSS; English placeholder text; Latin digits mixed with Persian by accident.
