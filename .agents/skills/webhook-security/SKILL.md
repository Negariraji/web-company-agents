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
