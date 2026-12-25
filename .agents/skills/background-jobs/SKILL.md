---
name: background-jobs
description: Run slow or retried work outside the request. Use for email, webhooks and expiry.
---

1. Put work in a queue with a job ID.
2. Retry with backoff; cap attempts.
3. Dead-letter failures and alert.
4. Jobs must be idempotent.

Quality bar: A crashed job can be retried safely.
Common mistakes: Long work inside the request; unbounded retries.
