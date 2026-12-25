---
name: idempotency
description: Make repeated requests safe. Use for payments, orders and jobs.
---

1. Require an idempotency key on create operations.
2. Store key and result; return the stored result on repeat.
3. Use unique constraints as the last defence.
4. Test double submit and retry.

Quality bar: Doing it twice has the effect of doing it once.
Common mistakes: Creating two orders on a double click.
