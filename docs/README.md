# Ship Gate

## What it is
Ship Gate is a read-only Forge app that audits a Jira version (release) across Jira, Confluence, and the Teamwork Graph. It returns a deterministic verdict (`READY`, `AT_RISK`, or `BLOCKED`) backed by linked evidence for every finding. The same audit logic is exposed through a Rovo agent, a Jira project page, and a Rovo MCP tool set.

## The problem
Teams track release work in Jira, but product scope and architectural decisions live in Confluence. Before shipping, nobody reliably cross-checks whether an upcoming version includes dropped features, violates an active decision, or leaves spec requirements uncovered.

## What it checks
1. **C1 — Open work (blocker):** Flags any issue in the version whose status category is not Done.
2. **C2 — Unowned open work (warning):** Flags open issues with no assignee.
3. **C3 — Blocked by unresolved issue (blocker):** Flags issues with an active `is blocked by` link to an unresolved issue.
4. **C4 — Spec drift (blocker / warning):** Flags issues matching Confluence "Out of scope" keywords (blocker) and "In scope" requirements with no covering issue (warning).
5. **C5 — Ignored decisions (blocker):** Flags issues matching keywords from Active rows in the Confluence Decision Log (Superseded rows are ignored).
6. **C6 — Unlinked work (info):** Queries the Teamwork Graph to flag issues not connected to any Confluence page (skipped gracefully if unavailable).

## How it uses the platform
- **Rovo Agent (`rovo:agent` + `rovo:skill`):** `ship-gate-agent` uses `ship-gate-playbook` to explain verdicts and reason about subtle spec drift.
- **Jira Project Page (`jira:projectPage`):** `ship-gate-page` renders a `@forge/react` UI Kit dashboard with version selector, verdict banner, and evidence table.
- **Rovo MCP (`rovo:mcp`):** `ship-gate-mcp` exposes the four read-only actions as MCP tools (`list-releases`, `get-readiness-verdict`, `get-spec-context`, `get-decisions`).
- **Teamwork Graph (`api.asUser().requestTeamworkGraph`):** Checks issue-to-Confluence-page connectivity for C6.

## Install and test
1. Open the Ship Gate install link and install the app on your Jira + Confluence test site.
2. Create the seed project, version, Confluence pages, and issues described in [seed/SEED.md](../seed/SEED.md).
3. Open the **Ship Gate** tab in the `SHIP` project navigation, or open **Rovo Chat** and select **Ship Gate**.
4. Select `v2.1` and click **Check release** (or ask Rovo: `"Can we ship v2.1?"`). Verify the verdict is `BLOCKED` with linked Jira/Confluence evidence.
5. *(MCP bonus)* Enable external MCP tool exposure in Atlassian Admin for the Ship Gate installation and call `get-readiness-verdict` from Rovo Studio or an MCP client.

## Conventions the app expects
1. The Jira version description contains `Spec: <url>` and `Decisions: <url>` pointing to Confluence pages.
2. The Spec page has an `In scope` heading with requirements prefixed `R1`, `R2`, etc., and an `Out of scope` heading with items ending in `keywords: word1, word2`.
3. A Jira issue covers requirement `Rn` if its summary starts with `[Rn]` or it has label `req-Rn`.
4. The Decisions page has a table with columns `ID | Decision | Status | Keywords`; only `Active` rows are enforced.
5. Keyword matching is whole-word and case-insensitive across issue summaries and labels.

## Known limitations
- Strictly read-only: Ship Gate never writes to Jira or Confluence and stores no data.
- Relies on the `Spec:` / `Decisions:` version description convention.
- `rovo:mcp` and Teamwork Graph are Preview features and degrade gracefully into `checksSkipped` if unavailable.
