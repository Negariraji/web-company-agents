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

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> safe-release check-release-ready.js .
It checks CI, tests on pull requests, secret files, customer data in .gitignore, a written rollback, backup and HTTPS instructions. Exit code 0 is required. It never deploys: a production deploy always needs a human approval (gate G6).
