---
name: secure-sessions
description: Manage sessions safely. Use for any login feature.
---

1. HttpOnly, Secure, SameSite cookies.
2. Rotate the session ID on login.
3. Absolute and idle timeouts.
4. Invalidate on logout and password change.

Quality bar: Session cookies are not readable by scripts.
Common mistakes: Long-lived tokens in localStorage.
