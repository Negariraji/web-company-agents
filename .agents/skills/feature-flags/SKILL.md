---
name: feature-flags
description: Release features behind switches. Use for risky or gradual releases.
---

1. Create the flag off by default.
2. Merge code behind it.
3. Enable for a few users, then all.
4. Remove the flag after stabilisation.

Quality bar: A feature can be turned off without a deploy.
Common mistakes: Flags that live forever.
