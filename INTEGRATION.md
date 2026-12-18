# INTEGRATION.md — Ship Gate
> Read after the lane files. This is how the lanes connect.

## Dependency order
Lane A skeleton (Dec 15) → everyone. Lane E seed (Dec 15–16) → everyone for testing. Lane A actions (Dec 17–18) → Lanes B, C. Lane D graph.js → called by Lane A's get-readiness-verdict (Dec 19 at the latest; before that C6 is always "skipped"). Lane E docs and video → last.

## Contract points (each is a place the build can break)
| # | Producer | Consumer | Contract | Verify by |
|---|----------|----------|----------|-----------|
| 1 | Lane A actions | Lane B agent | ReadinessReport, SpecContext, Decision[] shapes in BUILD.md | Ask the agent about v2.1 and compare with raw action output |
| 2 | Lane A lib | Lane C resolvers | Same functions as the actions use; report shape unchanged | UI shows same findings as the agent |
| 3 | Lane D graph.js | Lane A verdict | checkUnlinkedWork returns { findings, skippedReason }, never throws | Remove the scope once; report still returns |
| 4 | Lane A actions | Lane D MCP | Same four actions, same schemas | Call from Rovo Studio / external client |
| 5 | Lane E seed | All | SEED.md expected-findings table | Lane A acceptance test 2 and 3 |

## Order to wire and test
1. Skeleton deploys and installs (Lane A).
2. Seed exists and expected findings are written (Lane E).
3. get-readiness-verdict returns BLOCKED with C1–C3 only (Lane A, Dec 17).
4. C4 and C5 added: finding set matches SEED.md (Dec 18).
5. Agent returns the same verdict (Lane B, Dec 18–19).
6. Project page shows the same report (Lane C, Dec 19).
7. C6 and MCP wired (Lane D, by Dec 19, or dropped per Fallbacks).
8. Fix steps flip it to READY in all three surfaces (Dec 20).
9. Full demo rehearsal twice, then record (Dec 20–21).

## Common integration failures to check first
- Scope added in the manifest but not upgraded on the install: run `forge deploy` and `forge install --upgrade`.
- Confluence page URL in the version description has no `/pages/<id>` segment: fix the seed, don't change the parser.
- Teamwork Graph query registered but not propagated yet: wait, retry later, don't change the query.
- Agent verdict differs from UI: the agent must use the action's verdict word; fix the prompt, not the action.
- Manifest edit collisions: each lane edits only its own module block; run `forge lint` after every manifest change.

## Cut order if time runs short (cut from the top, keep the bottom)
1. External MCP client demo (keep rovo:mcp in Rovo Studio)
2. C6 and the Teamwork Graph bonus
3. "Ask the agent" button in the UI
4. Agent "possible issues" reasoning (keep verdict explanation)
5. Project page UI (keep agent + actions)
Never cut: C1–C5, the verdict rule, the agent, the seed data, the video, the install link.

## Final checklist before submit
Actions return correct reports on seed; agent matches; UI matches; BLOCKED→READY flip works from a clean reset; README judge steps tested; video public under 5 min; install link tested; Devpost form complete; submitted by Dec 22, 6pm IST.
