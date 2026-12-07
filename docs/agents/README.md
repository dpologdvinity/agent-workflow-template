# Agent tool configuration

`AGENTS.md` at the repo root is the single source of truth. Each tool either reads it
natively or imports it, so rules are written once.

| Tool          | How it picks up the rules                                                         | Files here                           |
| ------------- | --------------------------------------------------------------------------------- | ------------------------------------ |
| Claude Code   | `CLAUDE.md` imports `@AGENTS.md`                                                  | `CLAUDE.md`, `.claude/settings.json` |
| Codex CLI     | Reads `AGENTS.md` natively                                                        | `.codex/config.toml` (sandbox stub)  |
| Gemini CLI    | `GEMINI.md` imports `@AGENTS.md` (or set `context.fileName`)                      | `GEMINI.md`                          |
| OpenCode      | Reads `AGENTS.md` natively; `instructions` makes it explicit                      | `opencode.json`                      |
| CodeRabbit    | `.coderabbit.yaml` points path instructions and the knowledge base at `AGENTS.md` | `.coderabbit.yaml`                   |
| `@claude` bot | `claude.yml` runs Claude Code, which reads `CLAUDE.md`                            | `.github/workflows/claude.yml`       |

## Starting a task

```text
Work on https://github.com/<owner>/<repo>/issues/12 following AGENTS.md.
```

That is the whole prompt. The issue holds the goal, context, acceptance criteria, files, test
plan and out-of-scope list; `AGENTS.md` holds the process (worktree, tests first, draft PR,
own the PR). Because the spec is complete the agent should not need to ask questions.

## MCP servers and plugins

Keep a short list of the tools agents may use in this folder (name, purpose, cost, how to
install) so a new teammate or agent does not rediscover them. Do not commit config containing
tokens: share a `.mcp.json.example` with placeholder values and git-ignore the real file.
Prefer a small CLI over a chatty MCP server when both can do the job ([cost.md](../cost.md)).

## Adding another agent

Anything that reads Markdown instructions can follow `AGENTS.md`. Add a one-line stub file in
the tool's expected name that imports or points to it, and add a row above.
