#!/usr/bin/env bash
# Archive CI output (screenshots, reports) permanently as a release on a separate
# "artifacts" repository, because workflow artifacts expire. Entirely optional:
# when it is not configured the script prints a notice and exits 0, so forks and
# fresh template copies stay green.
#
# Usage:   scripts/archive-run.sh <kind> <file>...
# Config:  ARTIFACTS_REPO   repo variable, "owner/name" of the artifacts repo
#          ARTIFACTS_TOKEN  secret, a token with contents:write on that repo
# Context: ARCHIVE_REF, ARCHIVE_SHA, ARCHIVE_NOTES (all optional), GITHUB_RUN_ID,
#          GITHUB_OUTPUT (the release URL is written to it as `url`).
set -euo pipefail

kind="${1:?usage: archive-run.sh <kind> <file>...}"
shift

if [ -z "${ARTIFACTS_REPO:-}" ] || [ -z "${ARTIFACTS_TOKEN:-}" ]; then
  echo "::notice title=Archive skipped::Set the ARTIFACTS_REPO variable and ARTIFACTS_TOKEN secret to keep ${kind} permanently (see docs/screenshots.md)."
  exit 0
fi

if [ "$#" -eq 0 ]; then
  echo "::notice title=Archive skipped::No ${kind} files to archive."
  exit 0
fi

ref="${ARCHIVE_REF:-unknown}"
sha="${ARCHIVE_SHA:-unknown}"
# Release tags cannot contain slashes or spaces.
slug="$(printf '%s' "$ref" | tr -c 'A-Za-z0-9._-' '-' | cut -c1-60)"
tag="${kind}-${slug}-${sha:0:7}-run${GITHUB_RUN_ID:-local}"

# The token is passed per command so it never leaks into later steps.
if GH_TOKEN="$ARTIFACTS_TOKEN" gh release view "$tag" --repo "$ARTIFACTS_REPO" > /dev/null 2>&1; then
  GH_TOKEN="$ARTIFACTS_TOKEN" gh release upload "$tag" "$@" --clobber --repo "$ARTIFACTS_REPO"
else
  GH_TOKEN="$ARTIFACTS_TOKEN" gh release create "$tag" "$@" \
    --repo "$ARTIFACTS_REPO" \
    --title "${kind}: ${ref} @ ${sha:0:7}" \
    --notes "${ARCHIVE_NOTES:-Archived by CI run ${GITHUB_RUN_ID:-local}.}"
fi

url="https://github.com/${ARTIFACTS_REPO}/releases/tag/${tag}"
echo "Archived to ${url}"
if [ -n "${GITHUB_OUTPUT:-}" ]; then echo "url=${url}" >> "$GITHUB_OUTPUT"; fi
