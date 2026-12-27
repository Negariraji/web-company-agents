---
name: slo-and-alerts
description: Define service levels and alerts people can act on. Use before release.
---

1. Choose 3 to 5 indicators users feel (availability, latency, errors).
2. Set targets.
3. Alert on error-budget burn, not on every blip.
4. Link each alert to a runbook.

Quality bar: Every alert has an owner and a first step.
Common mistakes: Alerts that nobody can act on.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> slo-and-alerts smoke-check.js <base-url>
It checks a running site: pages, the API, that the admin area is not public, security headers and response time. Run it after every release and from a scheduler once the site is live. Exit code 0 is required.
