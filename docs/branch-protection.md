# Branch protection (human, once per repository)
The book: gates are enforced by CI and branch protection, not by the agent's goodwill.
Set on `main`: require pull request; require review from CODEOWNERS; require status checks `verify` (gates.yml) and `a11y-perf`; block force push; no admin bypass.
Agents get a scoped task token that cannot change these settings, edit `specs/*/gates.yaml`, or merge a pull request they wrote.
