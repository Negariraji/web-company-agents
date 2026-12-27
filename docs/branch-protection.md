# Branch protection (human, once per repository)
The book: gates are enforced by CI and branch protection, not by the agent's goodwill.
Set on `main`: require pull request; require review from CODEOWNERS; require status checks `verify` (gates.yml) and `a11y-perf`; block force push; no admin bypass.
Agents get a scoped task token that cannot change these settings, edit `specs/*/gates.yaml`, or merge a pull request they wrote.

## Two things CODEOWNERS cannot do alone
- The handles in `.github/CODEOWNERS` (`@product-owner`, `@tech-lead`, `@security-owner`) are placeholders. Replace them with real GitHub users or teams, otherwise nobody is asked to review gates and the rule does nothing. Then switch on "Require review from Code Owners" in the ruleset (this needs a second person: you cannot approve your own pull request).
- CI also refuses, on its own, any change by an `agent/*` branch to gate approvals, `.agents` rules, CI files and the checks (`tools/check-protected-paths.js`), and a `v*` release tag needs G1 to G6 (`tools/check-release.js`). Make agents use `agent/<TASK>-<name>` branches; this is what makes the rule bite.
