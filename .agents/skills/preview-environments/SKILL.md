---
name: preview-environments
description: Create a temporary environment per change. Use for acceptance at G4.
---

1. Deploy each pull request to its own URL.
2. Seed synthetic data only.
3. Protect it from search engines and the public if needed.
4. Delete it when the change is merged.

Quality bar: The product owner can test the exact change on a phone.
Common mistakes: Previews using production data.
