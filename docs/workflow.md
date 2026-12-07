# The workflow

One loop, whether the author is a person or an agent. The spec is written first, the
machine checks run in parallel, and a human decides.

```mermaid
flowchart LR
    A["Issue<br/>(agent-ready spec)"] --> B["Agent session<br/>in a git worktree"]
    B --> C["Draft PR<br/>(template, Closes #n)"]
    C --> D["CI gates"]
    C --> E["AI review<br/>(CodeRabbit vs AGENTS.md)"]
    C --> F["PR screenshots<br/>(archived)"]
    D --> G{"All green and<br/>screenshots reviewed?"}
    E --> G
    F --> G
    G -- "no: agent fixes,<br/>merges master, pushes" --> C
    G -- yes --> H["Mark ready<br/>+ human approval"]
    H --> I["Merge to master"]
    I --> J["Deploy<br/>(manual, production gate)"]
```

## Step by step

1. **Spec.** File an issue with the "Agent-ready task" form: goal, context, acceptance
   criteria, files likely touched, test plan, out of scope. A good spec can be written by
   an AI from a rough idea, but a human reads it before it is labeled `agent-ready`.
   Labels pick the agent: one `model:*`, one `effort:*`, plus `priority:*` and `size:*`.
2. **Start.** Paste the issue link into a fresh agent session (Claude Code, Codex, Gemini
   CLI, OpenCode: all read `AGENTS.md`). The agent runs `scripts/new-worktree.sh`, so
   several agents can work in parallel without touching each other or the main checkout.
3. **Build.** The agent writes the failing test, then the code, runs the targeted tests,
   then `npm run verify` once. It merges `origin/master` into the branch and pushes.
4. **Draft PR.** Opened early so CI starts. `pr-title` checks the Conventional Commit title.
5. **Machine review, in parallel.**
   - [CI gates](../.github/workflows/README.md): lint, types, unit tests with coverage
     thresholds, build, sharded Playwright e2e, CodeQL, gitleaks, dependency review.
   - **AI review**: CodeRabbit reads `.coderabbit.yaml`, which points at the "Code Review
     Rules" in `AGENTS.md`. It checks the diff against the issue's acceptance criteria and the
     repo's rules, not just generic style.
   - **Screenshots**: for UI changes, `pr-screenshots` posts one comment with the images and
     (when configured) a permanent archive link. See [screenshots.md](screenshots.md).
6. **Agent owns the PR.** It fixes red checks, answers every review comment (fix it or reply
   why not) and looks at every screenshot. It keeps the PR a draft until all of that is done.
7. **Human approval.** A code owner reviews the (already machine-reviewed) PR and approves.
   Auto-merge then merges when required checks are green. Agents never approve or merge
   their own work.
8. **Deploy.** Manual, behind the `production` environment's required reviewers.

## Why this shape

- **Complete specs are the cheapest lever.** An agent that has to infer scope burns tokens
  on exploration and ships the wrong thing; see [cost.md](cost.md).
- **Heavy checks run on CI, not on the developer's machine**, so a laptop stays free while
  several agents work.
- **Two independent reviewers** (a model that reads the rules, a human who owns the result)
  catch different failures.
- **Screenshots close the gap tests leave**: a green suite says nothing about how a page looks.
- **The same loop on GitLab**: see [gitlab.md](gitlab.md).

## Parallel agents

Each agent gets its own worktree on its own branch with `node_modules` symlinked from the
main checkout, its own dev-server port (`PORT=...`) and a disjoint file scope in its brief.
The main checkout stays on `master` and is read-only for agents. Cap concurrency (two is a
good default) so review stays possible for the human.
