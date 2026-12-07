# One-time repository setup

What a human owner does after "Use this template". Everything here needs an account permission
that CI or an agent should not have.

## Settings (all optional but recommended)

| Where                      | What                                                                                           |
| -------------------------- | ---------------------------------------------------------------------------------------------- |
| Settings > General         | Enable "Allow auto-merge" and "Automatically delete head branches"; default branch is `master` |
| Settings > Branches        | Protect `master`: require PR, required status checks, code-owner review, no force-push         |
| Settings > Environments    | Create `production`; add required reviewers                                                    |
| Settings > Pages           | Source: GitHub Actions (only if you use `deploy.yml`)                                          |
| Settings > Code security   | Enable secret scanning + push protection, dependency graph, Dependabot alerts                  |
| Settings > Social preview  | Upload `docs/images/board.png` (no API for this)                                               |
| Install the CodeRabbit app | https://coderabbit.ai (free for public repos); it picks up `.coderabbit.yaml`                  |

Branch protection and secret scanning from the CLI:

```bash
# protect master: PR required, these checks required, one approval, code owners
gh api -X PUT repos/<owner>/<repo>/branches/master/protection --input - <<'JSON'
{
  "required_status_checks": { "strict": true, "contexts": ["lint", "test", "build", "e2e (1/2)", "e2e (2/2)"] },
  "enforce_admins": false,
  "required_pull_request_reviews": { "required_approving_review_count": 1, "require_code_owner_reviews": true },
  "restrictions": null
}
JSON
gh api -X PATCH repos/<owner>/<repo> -F 'security_and_analysis[secret_scanning][status]=enabled' \
  -F 'security_and_analysis[secret_scanning_push_protection][status]=enabled'
```

Create the labels once: `scripts/sync-labels.sh`.

## Secrets and variables

| Name                | Kind     | Used by           | Without it                                            |
| ------------------- | -------- | ----------------- | ----------------------------------------------------- |
| `ANTHROPIC_API_KEY` | secret   | `claude.yml`      | `@claude` is skipped with a notice                    |
| `ARTIFACTS_REPO`    | variable | `screenshots.yml` | permanent archive skipped with a notice               |
| `ARTIFACTS_TOKEN`   | secret   | `screenshots.yml` | permanent archive skipped with a notice               |
| `AUTOFIX_ENABLED`   | variable | `autofix.yml`     | autofix job skipped (also install the autofix.ci app) |

Nothing else needs a secret: CI uses the built-in `GITHUB_TOKEN`.

## Verify the template is healthy

```bash
npm ci && npm run verify && npm run test:e2e
```
