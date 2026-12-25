---
name: supply-chain-ci
description: Protect the build from poisoned dependencies and actions. Use for CI configuration.
---

1. Pin actions and packages by version or hash.
2. Least-privilege tokens per job.
3. No secrets in pull requests from forks.
4. Generate and keep a dependency list.

Quality bar: A new dependency cannot run code in CI unnoticed.
Common mistakes: Using latest tags for actions.
