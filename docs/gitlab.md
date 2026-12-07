# Running the workflow on GitLab

[`.gitlab-ci.yml`](../.gitlab-ci.yml) implements the same gates as `.github/workflows/`, so a team
whose code lives on GitLab gets the same loop: spec, agent, merge request, CI and AI review, human
approval, merge. The AI review and agent rules are host-independent (`AGENTS.md`, `.coderabbit.yaml`).

> The pipeline was written against GitLab's documented CI syntax and template names and is checked
> as valid YAML; it has not been run on a live GitLab instance. Expect to adjust image tags,
> runner tags and template names to your GitLab version and policies (self-managed, offline, and
> FIPS environments often mirror images and templates internally).

## Job and workflow mapping

| GitHub workflow                 | GitLab equivalent                                                        | Notes                                                                                                                         |
| ------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `ci.yml` (lint, test, build)    | Jobs `lint`, `unit`, `build` in stages `lint`, `test`, `build`           | `npm ci` cached by lockfile; coverage parsed from output and shown on the MR                                                  |
| `e2e.yml`                       | Job `e2e` (`parallel: 2`, `--shard=$CI_NODE_INDEX/$CI_NODE_TOTAL`)       | Uses the official Playwright image; runs on MRs only when code paths changed (`rules:changes`)                                |
| `screenshots.yml`               | Job `screenshots`                                                        | Artifacts expire in 7 days                                                                                                    |
| `pr-screenshots.yml` (comment)  | `artifacts:expose_as: screenshots`                                       | Link appears in the merge request widget instead of a bot comment                                                             |
| archive to artifacts repo       | Optional job `archive-screenshots`                                       | Generic package registry; needs masked `ARTIFACTS_TOKEN` (and optional `ARTIFACTS_PROJECT_ID`); job is not created without it |
| `codeql.yml`                    | `include: Jobs/SAST.gitlab-ci.yml` (Semgrep-based)                       | Results in MR security widget (Ultimate) or as report artifacts                                                               |
| `gitleaks.yml`                  | `include: Jobs/Secret-Detection.gitlab-ci.yml`                           | Also enable push protection in project settings                                                                               |
| `dependency-review.yml`         | `include: Jobs/Dependency-Scanning.gitlab-ci.yml`                        | Plus `npm audit` in the `lint` job                                                                                            |
| `pr-title.yml`                  | Job `mr-title`                                                           | Checks `CI_MERGE_REQUEST_TITLE`; matters with squash merge                                                                    |
| `actionlint.yml`                | (not needed)                                                             | Use the CI Lint tool in the editor, or `glab ci lint`                                                                         |
| `deploy.yml` (`production` env) | Job `pages`, `when: manual`, `environment: production`                   | Protect the environment and require approvals (Settings > CI/CD > Protected environments)                                     |
| `automerge.yml`                 | Built in: "Merge when pipeline succeeds" / auto-merge                    | Set "Pipelines must succeed" and approvals under Merge request settings                                                       |
| `dependabot.yml` + automerge    | Renovate bot (or GitLab Dependency Scanning MRs)                         | Group minor/patch; enable auto-merge for that group                                                                           |
| `autofix.yml`                   | Pre-commit hook, or a `lint:fix` job pushing with a project access token | autofix.ci is GitHub-only                                                                                                     |
| `claude.yml` (`@claude`)        | Optional manual job `claude`                                             | Never created without `ANTHROPIC_API_KEY`; GitLab also has an official Claude Code integration with `@claude` mentions        |
| `link-check.yml`                | Scheduled pipeline running `lychee`                                      | Add a `schedule` pipeline in CI/CD > Schedules                                                                                |
| `.github/CODEOWNERS`            | `.gitlab/CODEOWNERS` (same syntax, `@group` or `@user`)                  | Enable "Code owner approval" on the protected branch                                                                          |
| `.github/ISSUE_TEMPLATE/*.yml`  | `.gitlab/issue_templates/*.md`                                           | GitLab templates are Markdown; copy the field headings from `agent_task.yml`                                                  |
| `pull_request_template.md`      | `.gitlab/merge_request_templates/Default.md`                             | Same checklist                                                                                                                |

## Setup checklist

1. Mirror or push this repo to GitLab; the default branch stays `master`.
2. Settings > Merge requests: "Pipelines must succeed", squash commits, and required approvals;
   Settings > Repository > Protected branches: no direct pushes to `master`.
3. Settings > CI/CD > Variables: add `ARTIFACTS_TOKEN` (masked, optional) and `ANTHROPIC_API_KEY`
   (masked, optional, never "expanded" in logs).
4. Settings > CI/CD > Protected environments: protect `production` and name the approvers.
5. Install the CodeRabbit GitLab integration (it supports GitLab and reads `.coderabbit.yaml`), or
   run another AI reviewer that reads `AGENTS.md`.
6. Copy the issue form's headings into `.gitlab/issue_templates/Agent-ready-task.md` and use
   GitLab labels in place of `.github/labels.tsv` (scoped labels such as `model::small` work well).

## Restricted environments

Defense and other regulated teams commonly run self-managed GitLab with no internet from runners:

- Mirror `node`, Playwright and scanner images into your registry and replace the image names.
- Mirror the npm registry (`npm config set registry ...` in the `.node` template) and use
  `npm ci --offline` with a populated cache.
- Browser tests need no external network: Playwright runs against the locally built app.
- The AI pieces are optional and replaceable: the agent rules and issue template work with any
  approved model or gateway, and no job fails when the API key is absent.
