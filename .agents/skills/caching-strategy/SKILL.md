---
name: caching-strategy
description: Choose cache rules per resource type. Use in performance and release work.
---

1. Fingerprinted assets: long cache, immutable.
2. HTML: short or validate each time.
3. API data: cache by how fresh it must be.
4. Never cache personal responses on shared caches.
5. Plan how to invalidate.

Quality bar: Each resource type has a documented rule.
Common mistakes: Caching logged-in pages publicly.
