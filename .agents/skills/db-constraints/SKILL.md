---
name: db-constraints
description: Enforce rules in the database. Use for every table.
---

1. Not null, unique, check and foreign key constraints.
2. Names that say what they enforce.
3. Test that violations are rejected.

Quality bar: Invalid data cannot be inserted by any code path.
Common mistakes: Relying only on application checks.
