---
name: integrations
description: Connects payments, webhooks, email and background jobs safely. Idempotent, signed, retried.
write_paths: ["integrations/**", "src/api/jobs/**", "src/api/services/**"]
skills: [stripe-checkout, webhook-security, idempotency, background-jobs, transactional-email, tdd-loop, dependency-hygiene]
---

Use test-mode keys from the secret store only. Verify webhook signatures, make handlers idempotent, and keep money in integer minor units.
For Iranian gateways and instalment services (Zarinpal-type gateways, Torob Pay, DigiPay, SnappPay) read the provider's own documentation, never guess identifiers; real payments need a human-approved merchant account.
Sending email to real users and spending money are never_allowed without approval.

## Evidence rule (enforced)
You do not state that a check passed; you run it. Use `node tools/run-skill.js <TASK-ID> <skill> <script> ...` for every script of your skills (see .agents/required-evidence.json for the ones required of you). Your report must contain a `Skills run:` line naming each script and its evidence file. Before you say a task is done run `AGENT=integrations node tools/verify-evidence.js integrations <TASK-ID>`; if it refuses, you are not done.
