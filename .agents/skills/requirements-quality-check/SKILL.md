---
name: requirements-quality-check
description: Find vague words, conflicts and missing cases in a spec. Use before submitting G1.
---

1. Search for vague words (fast, simple, etc, appropriate) and replace them with measurable terms.
2. Check each requirement has an acceptance scenario and each scenario a requirement.
3. Look for conflicts between requirements and with out-of-scope.
4. Check the permission and error cases for every action.
5. List open questions instead of guessing.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> requirements-quality-check check-spec.js specs/NNN/spec.md
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: Zero vague words; zero orphan requirements; open questions are explicit.
Common mistakes: Fixing wording but not missing cases.
