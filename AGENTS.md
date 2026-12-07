# Agent instructions

This file is the single source of truth for every coding agent working in this
repo (Claude Code, Codex, Gemini CLI, OpenCode) and for the AI reviewer. Tool-specific
files only point here (see [docs/agents/README.md](docs/agents/README.md)). Humans
should read [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/workflow.md](docs/workflow.md).

## Where things are

- `src/` the sample app (TypeScript, Vite). Pure logic in `router.ts` and `tasks.ts`, DOM in `views.ts`.
- `tests/unit/` Vitest. `tests/e2e/` Playwright behavior tests; `tests/e2e/shots/` screenshot captures.
- `.github/workflows/` GitHub Actions; `.gitlab-ci.yml` the GitLab equivalent ([docs/gitlab.md](docs/gitlab.md)).
- `docs/` workflow, cost, GitLab, screenshots and setup guides.

## Commands

| Command                | What it does                                                         |
| ---------------------- | -------------------------------------------------------------------- |
| `npm ci`               | Clean install (never `npm install` in a worktree; see below)         |
| `npm run lint`         | ESLint (strict, type-aware)                                          |
| `npm run format:check` | Prettier check (`npm run format` fixes)                              |
| `npm run typecheck`    | `tsc --noEmit`                                                       |
| `npm test`             | Unit tests (`npm run test:coverage` adds the thresholds CI enforces) |
| `npm run test:e2e`     | Playwright behavior tests (builds and serves the app itself)         |
| `npm run screenshots`  | Captures `screenshots/*.png`                                         |
| `npm run verify`       | Everything CI's lint, test and build jobs run                        |

Set `PORT=<unused port>` before Playwright runs: another agent may hold the default (4173).

## Rules

- TypeScript `strict`. No `any`, no `as` assertions where a type guard works, no `!` non-null assertions.
- Every code file starts with a header comment saying what it is for. Comment the why, not the what.
- Validate data from outside the program (URL, storage, network) before using it. Render user text with `textContent`, never `innerHTML`.
- Pure logic goes in `src/` modules with unit tests. A bug fix starts with a test that fails first.
- Playwright: no fixed sleeps (`waitForTimeout`). Use role and label locators and web-first assertions.
- Never commit secrets, `.env` files or tokens. Never print them. If one is about to be staged, stop and report it.
- Never write an absolute home directory (`/home/<user>/...`) in a file, commit or issue; use `~` or a repo-relative path.
- American English in code, comments and docs.
- Keep `README.md`, `ARCHITECTURE.md` and `CONTRIBUTING.md` accurate when you change architecture, scripts or APIs, and add a `CHANGELOG.md` line for every user-visible change.

## Agent workflow

1. **Start from an issue.** The issue is the spec ([issue-writing rules](#issue-writing-rules)). If it is
   missing something you need, ask or comment on the issue; do not guess.
2. **Work in a worktree.** Other agents work in the main checkout at the same time. It stays on `master`;
   never switch its branch and never commit, stash or discard there. Run
   `scripts/new-worktree.sh <type>/<name>` (creates `.worktrees/<name>` on that branch from `origin/master`,
   symlinks `node_modules`, and raises git's ref-lock timeouts so parallel fetches do not collide).
3. **Test first for logic.** Write the failing test, then the code. Run only the targeted tests while
   iterating; run `npm run verify` once before pushing.
4. **Keep the branch current.** Right before every push: `git fetch origin master && git merge origin/master`
   (merge, no rebase) so CI runs against the latest `master`.
5. **Open a draft PR early** with the template filled in and `Closes #<issue>`. CI starts immediately.
6. **Own the PR until it merges.**
   - A check fails: fix it.
   - The AI reviewer (CodeRabbit) comments: fix each real finding, or reply with why not; resolve the thread.
   - The PR produced screenshots (comment from `pr-screenshots`): look at every image. Fix what looks wrong
     before marking the PR ready. Keep it a draft while screenshots are pending or unreviewed.
   - Mark it ready only when every check is green and every item in the issue's acceptance criteria is done.
7. **A human approves and merges.** Agents never approve their own PR and never push to `master`.
   After the merge, delete your worktree and branch.

Name your session after the work (`Issue #12`, then `PR #34` once the PR exists) if your tool supports it.

## Issues and pull requests

- **Search before you file**: `gh issue list --search "<keywords>"` and `gh pr list`. Comment on an
  existing issue instead of opening a duplicate. Check for another agent's branch or worktree first.
- **File an issue for anything you find that is not your current task** (a bug, a flaky test, a docs gap,
  a follow-up you chose to skip). Do not fix it in the same branch.
- **One pull request per branch**, titled as a Conventional Commit (`fix(tasks): ignore blank titles`),
  with `.github/pull_request_template.md` filled in. Keep PRs small; split mixed concerns.
- **Commits** are atomic Conventional Commits: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `ci`, `perf`.
- Never merge a PR with a red or never-run check. Never push to `master` around CI.

### Issue-writing rules

An issue is the prompt. An agent should be able to finish it from a pasted link with no follow-up
questions, so write it that way (use the "Agent-ready task" form, `.github/ISSUE_TEMPLATE/agent_task.yml`):

1. **Goal in one or two sentences**: the outcome, not the implementation.
2. **Context**: why it matters, what exists today, links to related issues, PRs and docs. Name the files and
   functions involved; paste the exact error text or reproduction steps for bugs.
3. **Acceptance criteria as a checklist of observable facts**, each one verifiable by a command or a
   screenshot ("`npm test` passes with a new case for blank titles", not "handles blank titles well").
4. **Files likely touched**, so the agent reads the right code first (a hint, not a limit).
5. **Test plan**: which unit and e2e tests to add, and which screenshots must change.
6. **Out of scope**: what the agent must not do, to keep the diff reviewable.
7. **Labels**: exactly one `model:*` and one `effort:*` (which agent should take it), one `priority:*`,
   one `size:*`, an `area:*`, and `needs-owner` when a human decision blocks it. Run `scripts/sync-labels.sh`
   once to create them.
8. No secrets, no absolute home paths, no ambiguity words ("better", "clean up", "etc."). If two readers
   could build different things, the spec is not done.

## Code Review Rules

For reviewers (CodeRabbit, `@claude`, people). Flag these, most serious first. Formatting and lint are CI's
job; do not comment on them.

1. **Trust boundaries**: data from the URL, storage or network used without validation; secrets or keys in
   code, logs, issues or workflow files; `innerHTML` with user text; workflow changes that widen
   `permissions`, use `pull_request_target` with a checkout of PR code, or interpolate untrusted input
   (`${{ github.event... }}`) into a `run:` script.
2. **Types**: `any`, needless `as` assertions, `!` non-null assertions, swallowed errors.
3. **Tests**: pure logic without a unit test; a bug fix without a test that failed before it; a UI change
   without an updated screenshot shot; e2e tests with fixed sleeps.
4. **Spec**: the diff does not satisfy the linked issue's acceptance criteria, or does work listed under
   "Out of scope".
5. **Docs**: behavior, scripts or architecture changed without updating `README.md`, `ARCHITECTURE.md`,
   `CONTRIBUTING.md` or `CHANGELOG.md`.
6. **Hygiene**: a code file without its header comment; an absolute home path; unpinned third-party actions.

## Token efficiency

Cost is a feature (see [docs/cost.md](docs/cost.md)). In short:

- Grep first, then read only the line ranges you need. Never dump lockfiles, large JSON, logs or whole files.
  Use `tail`, `head`, `jq` and `grep -c`.
- Delegate to a fresh subagent whenever a step would put raw tool output in your context that you will not need
  again (multi-file exploration, log or diff triage, broad searches). Give it a self-contained brief and a word
  cap on its report. Do not fork your own context.
- Pick the model and effort per task: cheap and low for lookups and fact gathering, mid for routine edits and
  synthesis, strongest and high only for architecture, tricky algorithms and code review. Set both explicitly.
- Brief tightly: disjoint file scopes for parallel agents, at most two concurrent unless the owner says more.
- Do not poll. Use one blocking command (`gh run watch <id> --exit-status`, `gh pr checks <n> --watch`) or
  a single `sleep` plus check. Cap every wait and review loop; one bot-review round per PR.
- Iterate with targeted tests; run the full suite, lint and typecheck once before pushing.
- Batch independent tool calls in one turn. Do not re-read a file you just edited.

## Safety

- **Stash before anything destructive.** Before `git restore`, `git checkout .`, `git reset --hard`, `rm -rf`
  or any discarding command, run `git status`. If unrelated changes or untracked files exist, `git stash -u`
  first. Discarded work cannot be recovered.
- **Verify before done.** Run the tests, linter and typechecker and report the real result. Never claim
  success without running them. Do not skip tests or silence errors (`@ts-ignore`, `eslint-disable`) to get green.
- **Processes**: kill only PIDs you started and recorded (`$!`), never `pkill -f` or by name.
- **Never deploy** or touch production. `deploy.yml` runs only by hand behind the `production` environment.
- Do not enable branch protection, create secrets or change repo settings; log them for the owner in `docs/setup.md`.
