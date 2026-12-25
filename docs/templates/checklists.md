# Checklists
## Project setup
- [ ] AGENTS.md with commands, architecture and rules
- [ ] ownership.yaml and autonomy-policy.yaml
- [ ] Agent files for the roles you use (at least a builder and a reviewer)
- [ ] Skills installed and pinned; third-party skills read before use
- [ ] Hooks: ownership, secret scan, checks before done
- [ ] Required CI checks and gates.yaml per spec
## Reviewing a front-end change
- [ ] Every screen state implemented
- [ ] Semantic HTML, labels, keyboard works
- [ ] Tokens only; no unsafe HTML; no tokens in storage
- [ ] Screenshots at 375 px and 1280 px
## Reviewing a back-end change
- [ ] Input validated on the server
- [ ] Authorization policy on every route; default deny
- [ ] Transactions where needed; migration reversible
- [ ] Errors safe; logs free of secrets
## Before release (G6)
- [ ] G1 to G5 approved in gates.yaml
- [ ] Rollback tested; flag ready
- [ ] Quiet time chosen; people informed
- [ ] Monitoring and alerts active
