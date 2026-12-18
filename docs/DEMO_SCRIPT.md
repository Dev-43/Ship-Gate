# Ship Gate — Demo Script (< 4:30, Hard Limit 5:00)

## Shot List

| Time | Scene | What is on screen | Say (plain English, one idea) |
|------|-------|-------------------|-------------------------------|
| 0:00–0:25 | Problem | Jira release `v2.1` alongside Confluence Spec & Decision Log | Releases fail when teams ship work without checking the Confluence spec and past decisions against Jira. |
| 0:25–1:30 | Agent | Rovo chat: `"Can we ship v2.1?"` → `BLOCKED` | Ship Gate returns a deterministic `BLOCKED` verdict with linked evidence—catching the SSO issue only a cross-product check can see. |
| 1:30–2:10 | Evidence | Click through to Confluence Decision Log `D1` and Jira `SHIP-104` | Every finding links directly to the source Jira issue and Confluence quote so the team can verify immediately. |
| 2:10–3:00 | Project page | **Ship Gate** tab: same `BLOCKED` banner and findings table | The Jira project page runs the exact same checks without needing chat. |
| 3:00–3:40 | Fix | Perform the seed fix steps (move `SHIP-104`/`105`/`106`, finish `102`/`107`, add `[R4]`) | The team resolves the scope conflicts, blockers, and uncovered requirement. |
| 3:40–4:05 | Flip | Re-run **Check release** and ask Rovo again → `READY` | Both surfaces flip cleanly from `BLOCKED` to `READY`. |
| 4:05–4:30 | Platform | Quick shots: `rovo:mcp` tool call + Teamwork Graph C6 info finding | Powered by Forge: `rovo:agent`, `rovo:skill`, `rovo:mcp`, `jira:projectPage`, and Teamwork Graph. |

## Recording Rules
- 1080p screen capture with clear voiceover.
- No copyrighted music; no third-party logos.
- Rehearse the full `BLOCKED` → `READY` flow twice before recording.
- Upload to YouTube as **Public** before submitting.
