---
name: transactional-email
description: Send order and account emails safely. Use for notifications.
---

1. Templates in the repository; escape all variables.
2. Send from a verified domain.
3. Queue the send; record the result.
4. Never email real users from tests; sending to real users needs human approval.

Quality bar: Emails render and contain no unescaped input.
Common mistakes: Emailing customers during development.
