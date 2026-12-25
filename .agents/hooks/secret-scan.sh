#!/usr/bin/env bash
# After a file edit or before commit: blocks files that contain credentials.
set -uo pipefail
files=${@:-$(git diff --name-only HEAD 2>/dev/null)}
pat='(AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|sk_live_[0-9A-Za-z]{10,}|(api[_-]?key|secret|password|merchant[_-]?secret)["'"'"' ]*[:=]["'"'"' ]*[A-Za-z0-9/+_-]{12,})'
bad=0
for f in $files; do [ -f "$f" ] && grep -EnI "$pat" "$f" && { echo "Possible secret in $f" >&2; bad=1; }; done
[ $bad -eq 0 ] || exit 2
