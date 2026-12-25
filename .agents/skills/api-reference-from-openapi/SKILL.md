---
name: api-reference-from-openapi
description: Generate API reference from the contract. Use after contract changes.
---

1. Generate from api/openapi.yaml.
2. Add examples and error cases.
3. Never edit generated text by hand; fix the contract.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> api-reference-from-openapi gen-ref.js api/openapi.yaml docs/dev/api-reference.md
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: Docs and contract cannot disagree.
Common mistakes: Hand-written reference that drifts.
