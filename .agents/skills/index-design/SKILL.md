---
name: index-design
description: Add indexes for real query patterns. Use when queries are slow or new filters are added.
---

1. Read the query plan.
2. Index columns used in filters and joins; order composite indexes by selectivity.
3. Avoid indexes nobody uses.
4. Measure before and after.

Quality bar: The plan changes and the time improves.
Common mistakes: Indexing every column.
