---
name: classify-work-item
description: Choose the work lane (express, standard, feature, critical) and risk tags for a request. Use at intake of every request.
---

1. Read the request and list the files and areas it will touch.
2. Apply rules.yaml in this folder: critical if it touches auth, payments, permissions, migrations or personal data keywords; express if at most 3 files and only CSS, content or markdown; feature if it adds a route or endpoint; otherwise standard.
3. Add risk tags: auth, payments, pii, migration.
4. Write lane, tags and the stages that will run to the task board. A critical item always needs all gates plus the security owner on every change.
5. If unsure between two lanes, take the higher one and say why.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> classify-work-item classify.js --text "<request text>" <files you expect to touch...>
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: Lane and tags are written down with a one-line reason; no personal data ever runs in express.
Common mistakes: Calling a login change "small"; forgetting that stored waitlists or form messages are personal data.
