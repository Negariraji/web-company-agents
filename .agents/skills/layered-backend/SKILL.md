---
name: layered-backend
description: Keep routes thin, logic in services, queries in the data layer. Use for all back-end code.
---

1. Route: parse and validate, call a service, shape the response.
2. Service: business rules and transactions.
3. Data layer: queries only.
4. No business rules in routes; no HTTP in services.

Quality bar: Services can be tested without HTTP.
Common mistakes: SQL in route handlers.
