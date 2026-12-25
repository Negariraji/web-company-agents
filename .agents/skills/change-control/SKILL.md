---
name: change-control
description: Make every change to the site or code happen through an agent task with a record. Use whenever anyone asks for a change.
---

1. Turn the request into a task row (T-NN-NN) with owner, files, lane and risk tags.
2. Only the owning agent edits the files; ownership.yaml and the before-edit hook enforce it.
3. The agent records what changed, which files and why in its task report (docs/status/reports.md); the docs-writer compiles CHANGELOG.md from these reports.
4. A different agent reviews (Code Reviewer, Test Engineer); the writer never approves their own work.
5. A human approves the gate or merge when the lane requires it.
6. Append a short report to docs/status/reports.md: work done, problems, access or permission asked and who granted it.

Quality bar: Every changed file traces to a task and an agent; nothing is edited by hand outside the process.
Common mistakes: Quick manual edits "just this once"; missing report; the writer approving.
