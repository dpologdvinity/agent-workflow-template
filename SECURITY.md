# Security policy

## Reporting a vulnerability

Please do not open a public issue. Report privately through GitHub's
[private vulnerability reporting](https://github.com/dpologdvinity/agent-workflow-template/security/advisories/new)
or email kaitlynbassford@gmail.com. Include what you found, how to reproduce it and the
impact. Expect an acknowledgement within a few days.

## Scope and supported versions

Only the latest commit on `master` is supported. This repository is a template: if you
find a weakness in a workflow or agent rule (for example a way to run untrusted code with
secrets), that is in scope and welcome.

## What the template already does

- Third-party actions pinned by commit SHA, workflow `permissions` set to least privilege.
- `pull_request_target` jobs never check out or run PR code.
- Secret scanning (gitleaks), CodeQL, dependency review and `npm audit` on every change.
- Agents get no deploy rights: production deploys need a human approval on the `production` environment.
