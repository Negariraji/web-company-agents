# Rollback (written by the devops/sre agents, reviewed by a human)

Use this when a release breaks the site. Production changes always need the owner's approval.

1. Stop the new version: stop the process (`node server.js`) or the service that runs it.
2. Find the last good version: `git log --oneline` on main; pick the commit before the bad release.
3. Revert: `git revert <bad-commit>` (do not rewrite history), merge it through a pull request, or deploy the previous tag.
4. Start the site again with `ADMIN_PASSWORD` set, behind HTTPS.
5. Restore data only if the data files were damaged: see backup.md. A restore keeps a `.before-restore` copy of what it replaced.
6. Check the site: `node tools/run-skill.js <TASK-ID> slo-and-alerts smoke-check.js <site-url>` must pass.
7. Write what happened in docs/status/reports.md (incident report).
