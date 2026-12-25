---
name: csrf-protection
description: Block cross-site request forgery on state-changing requests. Use with cookie sessions.
---

1. SameSite cookies plus a custom header or token on every state-changing request.
2. Check Origin on POST, PUT, PATCH, DELETE.
3. Never change state on GET.
4. Test a forged request from another origin.

Quality bar: A cross-origin POST is rejected.
Common mistakes: Protecting forms but not the JSON API.
