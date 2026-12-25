---
name: safe-release
description: Release with a rollback ready. Use at G6.
---

1. Check G1 to G5 in gates.yaml.
2. Run the release checklist C.9.
3. Choose a quiet time; inform people.
4. Deploy behind a flag; watch metrics.
5. Roll back at once if error rate or latency passes thresholds.

Quality bar: Rollback was tested before release.
Common mistakes: Releasing before an exam day or a holiday sale peak.
