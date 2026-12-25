---
name: forms-and-validation
description: Build accessible forms validated the same way on client and server. Use for every form.
---

1. Use the shared schema on both sides.
2. Every input has a label and an error message tied to it.
3. Keep entered values after an error.
4. Prevent double submit; show a pending state.
5. Show a clear success state.
6. Never trust client validation alone.

Quality bar: Form works by keyboard; the server rejects what the client forgot.
Common mistakes: Placeholder as label; clearing the form on error.
