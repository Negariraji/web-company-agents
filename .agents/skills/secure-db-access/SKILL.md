---
name: secure-db-access
description: Access the database safely. Use for any query code.
---

1. Parameterised queries or the ORM only.
2. Least-privilege database user; read-only for tools.
3. Never connect agents to production data.
4. Do not expose IDs that grant access.

Quality bar: No string-built SQL anywhere.
Common mistakes: Using an admin account in the app.
