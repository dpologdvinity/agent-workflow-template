# Architecture

This repo has two layers: the **workflow system** (the product) and a deliberately tiny **sample
app** that gives the system real work to run.

## The workflow system

```text
issue form ──> AGENTS.md ──> agent (worktree) ──> PR ──┬─> CI gates ────────┐
 (the spec)    (the rules)                              ├─> AI review ───────┼─> human approval ─> merge ─> gated deploy
                                                        └─> screenshots ─────┘
                                                              └─> optional artifacts archive
```

| Piece         | Files                                                     | Responsibility                                                 |
| ------------- | --------------------------------------------------------- | -------------------------------------------------------------- |
| Spec          | `.github/ISSUE_TEMPLATE/agent_task.yml`                   | Force complete, unambiguous, checkable tasks                   |
| Rules         | `AGENTS.md` (+ per-tool stubs)                            | One source of truth for agents and reviewer; no per-tool drift |
| Isolation     | `scripts/new-worktree.sh`, `setup-git.sh`                 | Parallel agents on separate worktrees and branches             |
| Machine gates | `.github/workflows/`, `.gitlab-ci.yml`                    | Lint, types, tests, build, e2e, security, screenshots          |
| AI review     | `.coderabbit.yaml`                                        | Review the diff against `AGENTS.md` and the linked issue       |
| Human gate    | `CODEOWNERS`, branch protection, `production` environment | The only path to merge and deploy                              |
| Evidence      | `tests/e2e/shots/`, `scripts/archive-run.sh`              | Screenshots as artifacts, optionally archived to another repo  |

### Design decisions

- **Rules in one file.** Tools differ in how they load instructions; none of that should fork the rules.
  Stubs import `AGENTS.md`; the reviewer is pointed at the same file.
- **Same gates on two hosts.** The pipeline is expressed as small, named jobs so each maps one-to-one
  to a GitLab job ([docs/gitlab.md](docs/gitlab.md)).
- **Optional integrations degrade to notices.** Anything needing a secret (agent bot, archive,
  autofix) checks for it and skips with `::notice::`, so a fresh template copy is green.
- **Least privilege.** Workflows default to `contents: read`; write scopes are granted per job; third-party
  actions are pinned by SHA; `pull_request_target` jobs never check out PR code.
- **Skip work that cannot matter.** `scripts/docs-only.ts` lets e2e skip for documentation changes;
  unknown paths always run the full suite, so the failure mode is extra work, never missed tests.
- **The human decides.** Agents open and fix PRs; they cannot approve, merge to `master` or deploy.

## The sample app

A TypeScript + Vite single-page app, a hash-routed task board.

| Module          | Role                                                                        |
| --------------- | --------------------------------------------------------------------------- |
| `src/router.ts` | Pure `parseRoute` / `hrefFor` (routes: board, about, not-found)             |
| `src/tasks.ts`  | Pure, immutable task operations and filters                                 |
| `src/views.ts`  | DOM construction with `textContent` only (no `innerHTML`)                   |
| `src/main.ts`   | Holds state, subscribes to `hashchange`, re-renders; no logic, no unit test |

Tests: Vitest (`tests/unit`, jsdom, 80% thresholds), Playwright behavior tests (`tests/e2e/*.spec.ts`)
and screenshot captures (`tests/e2e/shots/*.shot.ts`) against the production build served by
`vite preview`.
