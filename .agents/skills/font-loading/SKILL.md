---
name: font-loading
description: Load fonts without blocking or shifting text. Use when custom fonts are used.
---

1. Limit to two families and few weights.
2. Self-host or preconnect; use font-display: swap.
3. Subset for Persian and Latin as needed.
4. Provide a close fallback stack.

Quality bar: Text is visible immediately; layout does not jump on swap.
Common mistakes: Many weights; blocking render on font files.
