---
name: screen-states
description: List and design every state of a screen. Use when designing or building any page or component that loads data or accepts input.
---

1. For each screen list: loading, empty, partial, error, success, unauthorised, offline.
2. For each state write: what the user sees, the exact text, and the next action offered.
3. Errors say what happened and what to do ("Card declined. Try another card.").
4. Components must render every listed state; add one component test per state.

Quality bar: No screen has an unlisted state; every error has a next action.
Common mistakes: Designing only the filled state; "Something went wrong" with no action.
