# Token efficiency

Agentic development is billed in tokens and in human attention. These practices cut both
without cutting quality. They are encoded in [AGENTS.md](../AGENTS.md) so every agent follows them.

## 1. Write complete specs

Most wasted tokens are exploration and rework. An agent given only "fix the task form" must
search, guess scope and ask or assume. An agent given an [agent-ready issue](../.github/ISSUE_TEMPLATE/agent_task.yml)
starts at the right files, knows what "done" means and what not to touch.

| Spec element         | What it saves                                       |
| -------------------- | --------------------------------------------------- |
| Files likely touched | Broad repo searches                                 |
| Acceptance criteria  | Rework cycles and "is this enough?" reasoning       |
| Test plan            | Choosing what to test; running the full suite early |
| Out of scope         | Scope creep that inflates the diff and the review   |

A rough idea can be turned into a full spec by a cheap model in one pass, then skimmed by a human.

## 2. Keep tool output out of the working context

Context is re-read on every turn, so every raw dump is paid for repeatedly.

- Grep first, read only the needed line ranges. Never `cat` a lockfile, a large JSON file or a whole log.
- Use `tail`, `head`, `jq` and `grep -c` to reduce output before it reaches the model.
- Prefer CLIs and short scripts to chatty MCP servers; if an MCP tool returns large payloads, wrap it
  so the agent receives a summary, or call it from a delegated subagent.
- Read screenshots only when a visual judgment is required, and only the key ones.

## 3. Delegate noisy work to subagents

When a step would dump output you will not need again (multi-file exploration, log triage, diff
review, broad research), spawn a fresh subagent with a self-contained brief and a report cap
("under 300 words: what changed, checks run, anything skipped"). The parent keeps the conclusion, not
the file dumps. Give parallel agents disjoint file scopes so they never redo or undo each other's work.

## 4. Choose the model and effort per task

| Task                                          | Model     | Effort |
| --------------------------------------------- | --------- | ------ |
| Web lookups, fact gathering, simple searches  | small     | low    |
| Routine edits, synthesis, reading screenshots | standard  | medium |
| Architecture, tricky algorithms, code review  | strongest | high   |

Record the choice on the issue (`model:*`, `effort:*` labels) so whoever starts the session does not
have to decide again.

## 5. Do not poll; cap loops

- Use one blocking command (`gh run watch <id> --exit-status`, `gh pr checks <n> --watch`) instead of
  a stream of short status checks.
- Give every wait and review loop a cap and a fallback. One bot-review round per PR: fix real findings
  once, merge on green, collect late comments into a follow-up issue.
- Start long jobs with `nohup ... > /tmp/name.log 2>&1 &` and read the log tail.

## 6. Test narrowly while iterating

Run the targeted tests for the code being changed; run the full suite, lint and typecheck once before
pushing. CI runs the heavy suites (sharded) so they cost no local CPU. `scripts/docs-only.ts` lets CI
skip browser tests entirely for documentation changes.

## 7. Spend external quotas deliberately

Free tiers have daily caps. Use scripted or offline models in tests, probe a live model with one request
before a long run, and schedule quota-heavy runs once instead of retrying blindly.

## Measuring it

Track per task: tokens or cost, wall time, number of review rounds, and whether the PR merged without
rework. If a class of issue keeps costing more than its `size:*` label predicts, the spec template is
missing a field; add it.
