---
name: webhook-security
description: Receive webhooks safely. Use for every provider callback.
---

1. Verify the signature on the raw body.
2. Reject old timestamps.
3. Respond fast; process in a job.
4. Make handlers idempotent.
5. Log event IDs, not payloads with personal data.

Quality bar: A forged or replayed webhook has no effect.
Common mistakes: Parsing JSON before verifying the signature.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> webhook-security check-integrations.js
It scans payment and webhook code for hard-coded secrets, missing signature checks, missing idempotency and money in floating point. If there is no such code it passes and says that nothing is connected; never claim in the site or a report that a payment gateway works when it is not connected.
