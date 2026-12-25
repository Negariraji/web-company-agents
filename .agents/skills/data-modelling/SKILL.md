---
name: data-modelling
description: Design tables, relations and constraints from the requirements. Use in the architecture stage.
---

1. List entities from the nouns in the spec.
2. Define keys, relations and constraints (not null, unique, check).
3. Note which fields are personal data and the retention time.
4. Draw the model in design.md under Data changes.
5. Mark what needs a migration.

Quality bar: Every requirement can be met without schema change; personal data is labelled.
Common mistakes: Storing computed values that can drift; money as floating point.
