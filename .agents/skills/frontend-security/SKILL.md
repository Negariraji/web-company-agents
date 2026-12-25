---
name: frontend-security
description: Prevent XSS, token theft and unsafe links in browser code. Use for any code that renders user content or handles sessions.
---

1. Render user text as text; never insert it as HTML. If HTML is required use a sanitiser.
2. Session in HttpOnly cookies, never in localStorage.
3. External links get rel="noopener noreferrer"; allow only https URLs from user data.
4. Set a content security policy where the platform allows.
5. Keep secrets out of client bundles.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> frontend-security scan-unsafe.js <folder>
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/ and checked by tools/verify-evidence.js before the task can be called done. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: A test with "<img src=x onerror=alert(1)>" renders as text.
Common mistakes: dangerouslySetInnerHTML; trusting URLs from forms.
