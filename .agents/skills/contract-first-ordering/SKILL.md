---
name: contract-first-ordering
description: Order tasks so contracts and schemas exist before code that depends on them. Use at planning.
---

1. Group A: migration, shared schemas, contract operations.
2. Group B: endpoint and page against a mock of the contract.
3. Group C: connect page to real API, end-to-end test, enable flag.
4. Put risky tasks (auth, payments, migrations) early inside their group.

Quality bar: No task depends on code that does not exist yet.
Common mistakes: Front end waiting for the back end because no contract was written.
