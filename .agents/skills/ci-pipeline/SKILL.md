---
name: ci-pipeline
description: Build a CI pipeline that enforces checks. Use when setting up or changing CI.
---

1. Steps: install, lint, type check, unit tests, build, integration tests, scan.
2. Required checks on the main branch.
3. Cache dependencies; keep it fast.
4. Report failures clearly.
5. Gate check script runs on every pull request.

Quality bar: Nothing merges with a red check.
Common mistakes: Optional checks that are always ignored.
