---
name: client-state
description: Keep browser state minimal and derived. Use when a component needs state.
---

1. Derive values instead of storing them.
2. Keep state close to where it is used; lift only when shared.
3. Server data belongs in the data layer, not in copied state.
4. Never put tokens or personal data in localStorage.
5. For a cart store only product IDs and quantities; read prices from the server.

Quality bar: State has one source of truth.
Common mistakes: Storing prices in the cart on the client and trusting them later.
