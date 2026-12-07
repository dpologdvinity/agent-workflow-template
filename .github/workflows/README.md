# .github/workflows

Every workflow, what triggers it and what it does. Actions are pinned by commit SHA (the
trailing comment names the version; Dependabot keeps both current). The shared
[`setup` composite action](../actions/setup/action.yml) installs Node from `.nvmrc` and runs
`npm ci` with caching. The GitLab equivalents are mapped in [`docs/gitlab.md`](../../docs/gitlab.md).

## Merge gate and tests

| File           | Trigger                         | What it does                                                                                            |
| -------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `ci.yml`       | push and PR to `master`         | Parallel jobs: `lint` (audit, ESLint, Prettier, tsc), `test` (Vitest with coverage thresholds), `build` |
| `e2e.yml`      | push and PR to `master`; manual | Playwright across 2 shards; skipped (with a notice) for docs-only PRs via `scripts/docs-only.ts`        |
| `pr-title.yml` | PR opened, edited, synchronized | Fails a PR whose title is not a Conventional Commit                                                     |

## Review and screenshots

| File                 | Trigger                                       | What it does                                                                                              |
| -------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `screenshots.yml`    | manual; reusable; push to `master` (UI paths) | Runs `npm run screenshots`, uploads the `screenshots` artifact, optionally archives to the artifacts repo |
| `pr-screenshots.yml` | PR touching `src/**`, `index.html`, shots     | Calls `screenshots.yml`, then posts or updates one PR comment with the links                              |
| `claude.yml`         | `@claude` in issues, PRs, reviews             | Runs Claude Code for collaborators. Opt-in: skips with a notice unless `ANTHROPIC_API_KEY` is set         |
| `autofix.yml`        | PR to `master`                                | Prettier and safe ESLint fixes pushed back via the autofix.ci app. Opt-in: needs `AUTOFIX_ENABLED=true`   |

The AI reviewer, CodeRabbit, is a GitHub app configured by [`.coderabbit.yaml`](../../.coderabbit.yaml), not a workflow.

## Auto-merge line

| File                       | Trigger                           | What it does                                                                                   |
| -------------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------- |
| `automerge.yml`            | PR opened, reopened, marked ready | Enables auto-merge for non-draft PRs from the same repo; branch protection still gates it      |
| `dependabot-automerge.yml` | PR to `master`                    | Auto-merges Dependabot's grouped minor and patch PR; majors and Actions bumps wait for a human |

Both use `pull_request_target` with no checkout and no third-party actions, so untrusted PR code never runs with a write token.

## Security and housekeeping

| File                    | Trigger                           | What it does                                                                                |
| ----------------------- | --------------------------------- | ------------------------------------------------------------------------------------------- |
| `codeql.yml`            | push, PR, weekly                  | CodeQL for TypeScript/JavaScript and for the workflows                                      |
| `gitleaks.yml`          | push, PR, weekly                  | Secret scan of the pushed commits (full history weekly)                                     |
| `dependency-review.yml` | PR changing `package*.json`       | Blocks new dependencies with high or critical advisories                                    |
| `actionlint.yml`        | push and PR changing `.github/**` | Lints the workflow files (including shellcheck on `run:` blocks)                            |
| `link-check.yml`        | weekly; manual                    | Checks links in docs; keeps one open issue of broken ones                                   |
| `deploy.yml`            | manual only                       | Build, then wait for approval on the `production` environment, then publish to GitHub Pages |

## Configuration these workflows read

| Name                | Kind     | Effect                                                         |
| ------------------- | -------- | -------------------------------------------------------------- |
| `ANTHROPIC_API_KEY` | secret   | Enables `claude.yml`                                           |
| `ARTIFACTS_REPO`    | variable | `owner/name` of the permanent screenshot archive repo          |
| `ARTIFACTS_TOKEN`   | secret   | Token with `contents: write` on the artifacts repo             |
| `AUTOFIX_ENABLED`   | variable | `true` turns on `autofix.yml` (install the autofix.ci app too) |

Anything unset is skipped with a `::notice::`, never a failure. Setup steps: [`docs/setup.md`](../../docs/setup.md).

## Notes

- A new workflow cannot be dispatched by hand until it exists on `master`.
- Dispatch with `gh workflow run <file> --ref <branch>`; watch with `gh run watch <id> --exit-status`.
- Never run `deploy.yml` without the owner's approval.
- Validate edits locally with `actionlint` before pushing.
