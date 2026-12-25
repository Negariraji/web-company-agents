---
name: bundle-budget
description: Set and enforce a size budget for scripts and styles. Use at project start and in CI.
---

1. Set a budget per page (for example under 170 KB script compressed).
2. Fail CI when exceeded.
3. Check what the biggest dependencies cost before adding one.
4. Split code per route; lazy-load heavy parts.

Quality bar: CI fails on a budget regression.
Common mistakes: Adding a library for one function.
