# Backup and restore of the site data (orders, messages, products)

The site keeps its data in `data/*.json` next to `server.js`. Orders contain phone numbers: keep backups private and never commit them.

1. Back up before every release and every day when orders arrive:
   `node .agents/skills/backup-restore/scripts/backup-data.js backup <site-folder> <private-backup-folder>`
2. Check it right away: `... backup-data.js verify <private-backup-folder>` (hashes and valid JSON).
3. Restore: stop the site, then `... backup-data.js restore <private-backup-folder> <site-folder> --force`.
4. Practise a restore into an empty folder once before going live.
5. The site must run behind HTTPS; the admin password is otherwise sent in clear text.
