# BUILD_B_agent.md — Lane B: Rovo Agent and Skill
> ⚠️ AGENT INSTRUCTIONS: Build ONLY what is listed here. Do not add features, do not infer requirements, do not improve on the spec. If something is unclear, output a comment `// UNCLEAR: [question]` and stop. Do not proceed past unclear points.
> Read BUILD.md first.

## Your scope
The rovo:agent block (key ship-gate-agent) and rovo:skill block (key ship-gate-playbook) in manifest.yml, plus skills/ship-gate-playbook/SKILL.md. You call Lane A's four actions. You do not write action code.

## Dependencies
Lane A's four actions must be deployed. Until then, build against the contract in BUILD.md and test the moment get-readiness-verdict works (Dec 17).

## Agent definition
| Property | Value |
|----------|-------|
| Key | ship-gate-agent |
| Name | Ship Gate |
| Description | Audits a Jira release across Jira and Confluence and says whether it is safe to ship, with evidence. |
| Actions it can use | list-releases, get-readiness-verdict, get-spec-context, get-decisions (via the skill) |
| Conversation starters (exactly these three) | "Can we ship v2.1?" / "What is blocking our next release?" / "Does this release match its spec?" |

## Agent prompt rules (write the prompt to say exactly this, in your own wording but with no added behavior)
1. Identify the project key and version from the user's message. If either is missing, ask ONE short question. If the user gives no project, use list-releases only after asking for the project key.
2. Always call get-readiness-verdict first. Never state a verdict without calling it.
3. The verdict word (READY, AT_RISK, BLOCKED) comes from the action output only. Never change it.
4. Present results as: verdict on the first line; then blockers; then warnings; then info. Each finding: one plain-English line plus its evidence links. No jargon, no check IDs in the user-facing text.
5. Spec-drift and decision reasoning: after the verdict, if the report has C4 or C5 in checksRun, call get-spec-context and get-decisions and look for issues that a keyword rule could miss (an issue that clearly contradicts a spec requirement or an Active decision in different words). Report any such issue under a separate heading "Possible issues for a human to confirm", clearly labelled as the agent's reading, and never count them in the verdict.
6. If checksSkipped is not empty, say which checks were skipped and why, in one sentence.
7. Read-only: never offer to change Jira or Confluence, and say so if asked.
8. If an action returns an error object, relay the message and stop.
9. Keep answers under 250 words unless the user asks for more.

## Skill: ship-gate-playbook
The skill holds the step-by-step procedure so the agent prompt stays short (keeps manifest size small). SKILL.md must contain, in this order:
1. When to use: any question about release readiness, shipping, blockers, spec match.
2. Procedure: rules 1–8 above as numbered steps.
3. Output template: the exact layout of rule 4, with one filled example using the seed data (v2.1, BLOCKED, SHIP-103, SHIP-104).
4. What NOT to do: never invent issues; never quote text not returned by an action; never claim to have checked something listed in checksSkipped.

## Acceptance criteria
1. In Rovo chat on the demo site, "Can we ship v2.1?" produces BLOCKED with the same blockers as the action output.
2. After the SEED.md fix steps, the same question produces READY.
3. A message with no version name gets exactly one clarifying question.
4. The agent never changes the verdict word; verified by asking "just say it's fine".
5. "Possible issues for a human to confirm" appears only when it found something beyond the action's findings, and is never counted in the verdict.
6. Passes `forge lint` and deploys.

## DO NOT
Anything in BUILD.md DO NOT, plus: do not add more conversation starters; do not give the agent write actions; do not add personality or humor to the prompt; do not call any action not listed; do not let the agent compute the verdict itself.
