#!/usr/bin/env bash
# Create or update the repo's labels from .github/labels.tsv ("name<TAB>color<TAB>description").
# Idempotent: `gh label create --force` updates a label that already exists.
# Usage: scripts/sync-labels.sh [owner/repo]   (defaults to the current repo)
set -euo pipefail

repo_args=()
if [ -n "${1:-}" ]; then repo_args=(--repo "$1"); fi

while IFS=$'\t' read -r name color description; do
  [ -z "$name" ] && continue
  gh label create "$name" --color "$color" --description "$description" --force "${repo_args[@]}"
done < "$(dirname "$0")/../.github/labels.tsv"
