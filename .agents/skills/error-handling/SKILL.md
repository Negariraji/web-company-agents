---
name: error-handling
description: Return safe, consistent errors. Use in all back-end code.
---

1. Throw typed application errors with a code and message.
2. Map them to status codes in one place.
3. Log details with a request ID; return only the safe message.
4. Never return stack traces or SQL errors.

Quality bar: Clients see helpful messages; logs hold the details.
Common mistakes: Catch-and-ignore; leaking internals.
