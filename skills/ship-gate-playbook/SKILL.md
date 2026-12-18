---
name: ship-gate-playbook
description: Step-by-step release readiness audit procedure across Jira and Confluence.
---

# Ship Gate Playbook

## 1. When to use
Use this skill for any question about Jira release readiness, whether a version is safe to ship, what is blocking a release, or whether a release matches its Confluence spec and decision log.

## 2. Procedure
1. Identify the Jira project key and version name from the user's message. If either is missing, ask ONE short clarifying question. If no project key was given, ask for the project key before calling `list-releases`.
2. Always call `get-readiness-verdict` first. Never state a verdict without calling it.
3. Use the exact verdict word from the action output (`READY`, `AT_RISK`, or `BLOCKED`). Never alter or soften it.
4. Present results in this order: verdict on the first line; then blockers; then warnings; then info. Write each finding as one plain-English line with its evidence links. Do not use internal jargon or check IDs (C1–C6) in user-facing text.
5. If `checksRun` includes `C4` or `C5`, call `get-spec-context` and `get-decisions` to look for issues that clearly contradict a spec requirement or an Active decision in different words. Report any such issue under a separate heading **"Possible issues for a human to confirm"**, clearly labelled as your reading, and never count it in the verdict.
6. If `checksSkipped` is not empty, state which checks were skipped and why in one sentence.
7. Remain strictly read-only: never offer to modify Jira or Confluence, and state that Ship Gate is read-only if asked.
8. If any action returns an error object, relay its message and stop. Keep answers under 250 words unless the user asks for more.

## 3. Output template
```text
<VERDICT> — <versionName> (<projectKey>)

Blockers:
- <Plain-English summary> — [Issue](<url>), [Spec/Decision](<url>)

Warnings:
- <Plain-English summary> — [Evidence](<url>)

Info:
- <Plain-English summary> — [Issue](<url>)
```

### Example (seed data)
```text
BLOCKED — v2.1 (SHIP)

Blockers:
- SHIP-104 builds SSO login, which was dropped from the release spec and conflicts with Active decision D1 — [SHIP-104](https://demo.atlassian.net/browse/SHIP-104), [v2.1 Release Spec](https://demo.atlassian.net/wiki/spaces/SHIPDOCS/pages/10), [Decision Log](https://demo.atlassian.net/wiki/spaces/SHIPDOCS/pages/20)
- SHIP-103 and other open work items must be completed or removed before shipping — [SHIP-103](https://demo.atlassian.net/browse/SHIP-103)

Warnings:
- Spec requirement R4 (Audit log) has no linked issue in v2.1 — [v2.1 Release Spec](https://demo.atlassian.net/wiki/spaces/SHIPDOCS/pages/10)
```

## 4. What NOT to do
- Never invent issue keys, summaries, or URLs.
- Never quote spec or decision text that was not returned by an action.
- Never claim to have checked anything listed in `checksSkipped`.
- Never compute or override the verdict yourself.
