---
name: design-tokens
description: Define colours, type, spacing, radius and shadow as named tokens. Use once per project and when branding changes.
---

1. Take brand input from the client (logo, colours, template choice) or choose a restrained palette.
2. Define semantic tokens (surface, text, accent, danger) not raw names.
3. Check contrast of every text and surface pair at least 4.5:1 (3:1 for large text).
4. Define a type scale and a spacing scale.
5. Export as CSS variables and the Tailwind config if used.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> design-tokens contrast.js "<fg hex>" "<bg hex>"   or   tokens.json
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: Components use tokens only; contrast is checked and recorded.
Common mistakes: Brand colours failing contrast; tokens named after colours (blue-500) instead of roles.
