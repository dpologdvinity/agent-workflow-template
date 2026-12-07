# Screenshots and the artifacts archive

Tests prove behavior; screenshots prove appearance. Every PR that changes `src/`, `index.html` or
the shot definitions gets a screenshot run, and a human (or the owning agent) looks at the images
before the PR is marked ready.

## How it works

1. `tests/e2e/shots/pages.shot.ts` defines one capture per page or state. Add a shot when a
   change alters what a user sees.
2. `npm run screenshots` writes `screenshots/*.png` (locally, and in CI).
3. [`screenshots.yml`](../.github/workflows/screenshots.yml) uploads them as the `screenshots`
   workflow artifact (kept 7 days). It also runs by hand and on pushes to `master`, so the latest
   reference set always exists.
4. [`pr-screenshots.yml`](../.github/workflows/pr-screenshots.yml) calls it for pull requests and
   keeps **one** comment on the PR with the links.
5. Optional: copy the images to a separate **artifacts repository** so they outlive the 7-day
   artifact and do not bloat this repo's history.

Download any run: `gh run download <run-id> -n screenshots`.

## Configure the permanent archive (optional)

Without this, the archive step prints a notice (`Archive skipped`) and the workflow stays green.

1. Create a repository for artifacts (private or public), for example `your-org/your-repo-artifacts`.
2. Create a token with `contents: write` on that repo only (a fine-grained personal access
   token or a GitHub App token).
3. In this repo set the **variable** `ARTIFACTS_REPO` to `your-org/your-repo-artifacts` and the
   **secret** `ARTIFACTS_TOKEN` to the token.

[`scripts/archive-run.sh`](../scripts/archive-run.sh) then creates one release per run
(`screenshots-<branch>-<sha>-run<id>`) holding the PNGs. The PR comment links it.

On GitLab the equivalents are `artifacts: expose_as` (shows the images in the merge request widget) and
the optional `archive-screenshots` job that uploads to the generic package registry; see
[gitlab.md](gitlab.md).

## Reference image

![The task board](images/board.png)
