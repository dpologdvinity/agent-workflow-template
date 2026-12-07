# Changelog

All notable changes are documented here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/);
versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Sample task-board app (TypeScript, Vite) with Vitest, Playwright and screenshot suites.
- GitHub Actions: merge gate, sharded e2e, screenshots with optional permanent archive, PR screenshot
  comments, gated deploy, auto-merge, CodeQL, gitleaks, dependency review, actionlint, PR title check.
- GitLab CI pipeline with SAST, secret and dependency scanning templates and a manual `production` deploy.
- Shared `AGENTS.md` with issue-writing, code-review, token-efficiency and safety rules; stubs for Claude Code,
  Codex, Gemini CLI and OpenCode; `.coderabbit.yaml`.
- Agent-ready issue form, bug and feature forms, PR template, CODEOWNERS, Dependabot, labels, SECURITY.md.
- Docs: workflow, cost, GitLab mapping, screenshots and setup guides.
