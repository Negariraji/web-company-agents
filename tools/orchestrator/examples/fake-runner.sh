#!/usr/bin/env bash
# Demo runner, no AI: a "good agent" that only answers the reviewer. Used by tools/selftest.sh to test the orchestrator.
if [ "$1" = "code-reviewer" ]; then echo "APPROVE: demo"; else echo "done (demo)"; fi
