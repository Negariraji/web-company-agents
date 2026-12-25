---
name: threat-model-stride
description: Find threats with STRIDE before building. Use for any new data, endpoint or integration.
---

1. Draw the data flow: actors, boundaries, stores.
2. For each element check Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege.
3. Record each threat with mitigation and owner.
4. Save docs/security/threat-model.md; update the permission matrix.

Quality bar: Every endpoint and store has at least one considered threat.
Common mistakes: Generic lists not tied to this system.
