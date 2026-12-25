---
name: web-test-pyramid
description: Decide which tests to write at which level. Use when planning tests for a feature.
---

1. Many unit tests for logic.
2. Integration tests for routes and database.
3. A few end-to-end tests for the main flows.
4. Accessibility and security checks as separate suites.
5. Map each acceptance scenario to exactly one level.

Quality bar: Fast tests catch most failures; end-to-end tests cover only critical paths.
Common mistakes: Everything as slow end-to-end tests.
