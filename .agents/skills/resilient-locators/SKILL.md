---
name: resilient-locators
description: Find elements in ways that survive redesigns. Use in all UI tests.
---

1. Prefer role and accessible name, then label, then text.
2. Add data-testid only when nothing else works.
3. Never use CSS class chains or positions.
4. Wait for conditions, never fixed sleeps.

Quality bar: A visual restyle does not break tests.
Common mistakes: Selecting by class names.
