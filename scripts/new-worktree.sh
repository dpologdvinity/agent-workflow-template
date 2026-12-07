#!/usr/bin/env bash
# Create an isolated worktree for one agent task, from the latest origin/master.
#
# Usage: scripts/new-worktree.sh <type>/<name>      e.g. feat/blank-titles
#
# Result: .worktrees/<name> on branch <type>/<name>, with node_modules symlinked
# from the main checkout (so no second npm install). Clean up after the merge:
#   git worktree remove .worktrees/<name> && git branch -d <type>/<name>
set -euo pipefail

branch="${1:?usage: new-worktree.sh <type>/<name>}"
case "$branch" in
  feat/* | fix/* | refactor/* | test/* | docs/* | chore/* | ci/* | perf/*) ;;
  *) echo "branch must start with feat/, fix/, refactor/, test/, docs/, chore/, ci/ or perf/" >&2; exit 1 ;;
esac
name="${branch#*/}"

root="$(git rev-parse --show-toplevel)"
cd "$root"
bash "$root/scripts/setup-git.sh" > /dev/null
git fetch origin master
git worktree add -b "$branch" ".worktrees/$name" origin/master

# Share dependencies (and tool caches, when present) with the main checkout.
for dir in node_modules .cache; do
  if [ -d "$root/$dir" ]; then ln -s "$root/$dir" ".worktrees/$name/$dir"; fi
done
echo "Worktree ready: .worktrees/$name (branch $branch). cd there; keep the main checkout on master."
