#!/usr/bin/env bash
# One-time (idempotent) git setup per clone. Worktrees share the remote refs, so
# two agents fetching at once otherwise fail with "cannot lock ref" after git's
# 100 ms default lock timeout. Raise the timeouts and use merge on pull.
set -euo pipefail

git config core.filesRefLockTimeout 10000
git config core.packedRefsTimeout 10000
git config pull.rebase false
echo "git ref-lock timeouts raised for parallel worktrees"
