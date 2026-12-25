---
name: stripe-checkout
description: Integrate hosted checkout payments safely. Use for card payments with a provider-hosted page; for Iranian gateways follow the provider's own documentation.
---

1. Create the session on the server from database prices, never from client prices.
2. Redirect to the provider's hosted page.
3. Confirm payment only from the signed webhook, not from the redirect.
4. Use test mode until a human approves live keys.
5. Never store card data or secret keys in code, reports or site files.

Quality bar: A forged redirect cannot mark an order paid.
Common mistakes: Trusting the success URL; prices from the browser.
