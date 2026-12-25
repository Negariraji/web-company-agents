---
name: prepare-gate-packet
description: Write the one-page summary a human needs to decide a gate (G1 to G6) using the gate packet template. Use before asking for any approval.
---

1. Copy docs/templates/gate-packet.md.
2. State the decision requested in one sentence and your recommendation with the reason.
3. Put the questions in a table: question, options, recommendation.
4. Link the evidence: spec, prototype, test and scan reports, screenshots.
5. List risks, assumptions and what the agents did NOT verify.
6. Stop. Do not start the next stage. Only a human edits specs/NNN/gates.yaml.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> prepare-gate-packet make-packet.js G1 specs/NNN
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: A human can decide in the time listed for the gate (10 to 90 minutes).
Common mistakes: Long summaries; hiding failed checks; marking the gate approved yourself.
