---
name: backup-restore
description: Back up, verify and restore the site's data files (orders, messages, products). Use before every release and on a schedule once the site is live.
---

1. Back up before each release and daily when orders arrive: copy data/*.json to a private folder outside the repository.
2. Verify every backup right after it is made (hashes and valid JSON). A backup you never verified is not a backup.
3. Practise a restore into a spare folder once; write the steps in docs/runbooks/backup.md.
4. Orders contain phone numbers: keep backups private, never commit them, delete old ones by the owner's retention rule.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> backup-restore backup-data.js backup <site-dir> <backup-dir>
    node tools/run-skill.js <TASK-ID> backup-restore backup-data.js verify <backup-dir>
Exit code 0 is required. The output is saved to project/evidence/<TASK-ID>/. If a script fails, fix the cause and run it again; never edit the evidence.

Quality bar: a restore into an empty folder gives back files with the same hashes.
Common mistakes: backing up into the same folder that is committed; never testing a restore.
