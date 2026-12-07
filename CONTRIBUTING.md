# Contributing

The same rules apply to people and agents; the full version is [AGENTS.md](AGENTS.md).

## Local setup

```bash
git clone https://github.com/dpologdvinity/agent-workflow-template.git
cd agent-workflow-template
nvm use            # Node from .nvmrc (22)
npm ci
bash scripts/setup-git.sh
```

## Commands

| Command               | Purpose                                             |
| --------------------- | --------------------------------------------------- |
| `npm run dev`         | Vite dev server                                     |
| `npm run lint`        | ESLint                                              |
| `npm run format`      | Prettier (write); `format:check` to verify          |
| `npm run typecheck`   | `tsc --noEmit`                                      |
| `npm test`            | Unit tests; `test:coverage` enforces thresholds     |
| `npm run test:e2e`    | Playwright (`npx playwright install chromium` once) |
| `npm run screenshots` | Writes `screenshots/*.png`                          |
| `npm run verify`      | Everything CI's lint, test and build jobs run       |

Validate workflow edits with `actionlint` and shell scripts with `shellcheck`.

## Branches and commits

- Default branch is `master`; never push to it. Work on `<type>/<name>` branches, ideally in a worktree:
  `scripts/new-worktree.sh feat/my-change`.
- Commits and PR titles are Conventional Commits: `feat(tasks): ...`, `fix`, `refactor`, `test`, `docs`, `chore`, `ci`, `perf`.
- Atomic commits; merge `origin/master` into your branch before pushing (no rebase).

## Pull requests

Fill in the template, link the issue (`Closes #n`), keep the PR a draft until checks are green and
screenshots are reviewed, answer every review comment, and update `CHANGELOG.md` for user-visible changes.
Start work from an issue written with the **Agent-ready task** form.

## Reporting security issues

See [SECURITY.md](SECURITY.md).
