---
name: input-validation
description: Validate every input at the boundary with the shared schemas. Use in every route.
---

1. Validate params, query, body and headers.
2. Reject unknown fields where it matters.
3. Limit sizes and lengths.
4. Return field-level errors in the standard shape.
5. Never build queries or HTML from raw input.

Quality bar: Invalid input never reaches business logic.
Common mistakes: Validating only in the browser.
