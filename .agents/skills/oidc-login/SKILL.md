---
name: oidc-login
description: Implement login with OpenID Connect or a standard provider. Use when users sign in.
---

1. Use the authorization code flow with PKCE.
2. Verify state, nonce and token signatures.
3. Create the session server-side; keep tokens out of the browser.
4. Handle logout and expired sessions.

Quality bar: Login cannot be forged or replayed.
Common mistakes: Writing a custom password system when a provider exists.
