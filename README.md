# agent-workflow-template

[![CI](https://github.com/dpologdvinity/agent-workflow-template/actions/workflows/ci.yml/badge.svg)](https://github.com/dpologdvinity/agent-workflow-template/actions/workflows/ci.yml)
[![e2e](https://github.com/dpologdvinity/agent-workflow-template/actions/workflows/e2e.yml/badge.svg)](https://github.com/dpologdvinity/agent-workflow-template/actions/workflows/e2e.yml)
[![CodeQL](https://github.com/dpologdvinity/agent-workflow-template/actions/workflows/codeql.yml/badge.svg)](https://github.com/dpologdvinity/agent-workflow-template/actions/workflows/codeql.yml)
![Node 22+](https://img.shields.io/badge/node-22%2B-339933)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

**A repo template for AI-assisted engineering that stays reviewable.** Agents work from complete,
AI-written issue specs and open pull requests; an AI reviewer checks each diff against the repo's own
rules; heavy CI gates catch regressions; screenshots are archived; a human approves every merge.
It runs on **GitHub Actions** and on **GitLab CI**.

Distilled from a daily agentic workflow. Click **Use this template**, delete the sample app, keep the loop.

![The sample task board the pipeline runs against](docs/images/board.png)

## The loop

```mermaid
flowchart LR
    A["Issue<br/>(agent-ready spec)"] --> B["Agent in a<br/>git worktree"]
    B --> C["Draft PR"]
    C --> D["CI gates"]
    C --> E["AI review vs<br/>AGENTS.md"]
    C --> F["Screenshots<br/>(archived)"]
    D --> G{"Green and<br/>reviewed?"}
    E --> G
    F --> G
    G -- no --> C
    G -- yes --> H["Human approval<br/>+ merge"]
    H --> I["Gated deploy"]
```

Details: [docs/workflow.md](docs/workflow.md).

## What you get

- **Agent-ready issue form** (`.github/ISSUE_TEMPLATE/agent_task.yml`): goal, context, acceptance criteria, files likely touched, test plan, out of scope. Paste the link into a fresh session and the agent has everything.
- **One rules file for every agent**: `AGENTS.md` (repo rules, issue-writing rules, code-review rules, token efficiency, safety). Claude Code, Codex, Gemini CLI and OpenCode all follow it ([docs/agents](docs/agents/README.md)).
- **Parallel agents without collisions**: `scripts/new-worktree.sh` gives each task its own worktree and branch.
- **AI review against your rules**: `.coderabbit.yaml` points CodeRabbit at the "Code Review Rules" in `AGENTS.md` and at each issue's acceptance criteria.
- **Heavy CI gates**: lint, types, unit tests with coverage thresholds, build, sharded Playwright e2e, CodeQL, gitleaks, dependency review, `npm audit`, actionlint ([workflows README](.github/workflows/README.md)).
- **Screenshots as evidence**: captured on every UI PR, posted in one PR comment, optionally archived permanently to a separate repo ([docs/screenshots.md](docs/screenshots.md)).
- **Human in the loop**: code-owner approval, auto-merge only on green, deploys behind a `production` environment.
- **GitLab parity**: `.gitlab-ci.yml` with the same stages and GitLab's security templates, plus a workflow-by-workflow mapping ([docs/gitlab.md](docs/gitlab.md)).
- **Cost discipline**: practices for cheaper, faster agent runs ([docs/cost.md](docs/cost.md)).
- **Opt-in AI, never a failure**: no API key or archive repo configured means a notice, not a red build.
- **Repo hygiene**: Dependabot (grouped), SECURITY.md, CODEOWNERS, PR and issue templates, labels, Conventional Commits, SHA-pinned actions.

## Quickstart

1. Click **Use this template** on GitHub (or `gh repo create my-project --template dpologdvinity/agent-workflow-template --public`).
2. Install and run the checks:

   ```bash
   npm ci
   npm run verify        # lint, format, types, unit tests + coverage, build
   npm run test:e2e      # Playwright (first run: npx playwright install chromium)
   npm run screenshots   # writes screenshots/*.png
   ```

3. Create the labels: `scripts/sync-labels.sh`.
4. Follow [docs/setup.md](docs/setup.md): branch protection, the `production` environment, optional secrets, the CodeRabbit app.
5. Replace the sample app in `src/` and `tests/` with your own. Keep `AGENTS.md`, the workflows and the templates, and edit the commands table in `AGENTS.md` if your scripts differ.
6. File your first task with the **Agent-ready task** form and hand the link to an agent.

On GitLab: push the repo there and read [docs/gitlab.md](docs/gitlab.md).

## Repository layout

| Path                                                 | Purpose                                                           |
| ---------------------------------------------------- | ----------------------------------------------------------------- |
| `AGENTS.md`                                          | Rules for every agent and for the AI reviewer                     |
| `CLAUDE.md`, `GEMINI.md`, `opencode.json`, `.codex/` | Per-tool stubs that point at `AGENTS.md`                          |
| `.github/`                                           | Workflows, issue and PR templates, CODEOWNERS, Dependabot, labels |
| `.gitlab-ci.yml`                                     | GitLab pipeline                                                   |
| `.coderabbit.yaml`                                   | AI reviewer configuration                                         |
| `scripts/`                                           | Worktree, label and archive helpers; CI scope detection           |
| `src/`, `tests/`                                     | The sample task-board app and its unit, e2e and screenshot suites |
| `docs/`                                              | Workflow, cost, GitLab, screenshots and setup guides              |

See [ARCHITECTURE.md](ARCHITECTURE.md) for how the pieces fit and [CONTRIBUTING.md](CONTRIBUTING.md) for local development.

## License

[MIT](LICENSE) (c) Kaitlyn Bassford.
