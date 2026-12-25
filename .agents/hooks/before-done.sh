#!/usr/bin/env bash
# When the agent says the task is finished: refuse "done" until checks pass.
set -euo pipefail
npm run check --if-present || { echo "Type or lint errors: task is not done." >&2; exit 2; }
npm test --if-present || { echo "Tests fail: task is not done." >&2; exit 2; }
if git diff --name-only origin/main 2>/dev/null | grep -q '^tests/e2e/' && [ "${AGENT:-}" != "test-engineer" ]; then
  echo "You changed acceptance tests in tests/e2e. Only the Test Engineer may do that." >&2; exit 2
fi
bash "$(dirname "$0")/secret-scan.sh"
if [ -n "${AGENT:-}" ] && [ -n "${TASK:-}" ]; then node tools/verify-evidence.js "$AGENT" "$TASK" || exit 2; fi
