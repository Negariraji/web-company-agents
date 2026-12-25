---
name: observability-instrumentation
description: Add logs, metrics and traces that help find problems. Use for new endpoints and jobs.
---

1. Structured logs with request ID.
2. Count and time each operation; label by route and status.
3. Trace calls to databases and external services.
4. Never log secrets or personal data.

Quality bar: A failure can be found from the request ID.
Common mistakes: Logging whole request bodies.
