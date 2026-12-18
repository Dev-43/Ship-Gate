# Ship Gate — Devpost Submission Draft

- **Title:** Ship Gate
- **Tagline:** Cross-product release readiness auditor across Jira, Confluence, and Teamwork Graph.
- **Category:** Apps for Software Teams
- **Bonus Prizes:**
  - Best Agents (`rovo:agent` + `rovo:skill` + `action`)
  - Best Atlassian MCP (`rovo:mcp` — include only if Day-1 go/no-go passed)
  - Best Teamwork Graph (`requestTeamworkGraph` C6 — include only if Day-1 go/no-go passed)

## Description
Ship Gate is a read-only Forge app that audits an unreleased Jira version across Jira, Confluence, and the Teamwork Graph and returns a deterministic verdict (`READY`, `AT_RISK`, or `BLOCKED`) with linked evidence for every finding. Teams can run the exact same audit from a Rovo agent (`Ship Gate`), a Jira project page tab (`Ship Gate`), or a Rovo MCP tool set (`ship-gate-mcp`).

## How It Meets the Technology Requirement
Built on the Atlassian Forge Node.js runtime (`nodejs22.x`) with `api.asUser()` exclusively:
- `jira:projectPage` (`ship-gate-page`) rendered natively with `@forge/react` UI Kit and `@forge/resolver` / `@forge/bridge`.
- Four `action` modules (`list-releases`, `get-readiness-verdict`, `get-spec-context`, `get-decisions`) backed by Jira Cloud REST v3 and Confluence Cloud REST v2.
- `rovo:agent` (`ship-gate-agent`) + `rovo:skill` (`ship-gate-playbook`) for evidence-backed release Q&A and spec-drift reasoning.
- `rovo:mcp` (`ship-gate-mcp`) exposing the four read-only audit actions as MCP tools.
- Teamwork Graph (`api.asUser().requestTeamworkGraph`) for unlinked-work detection (`C6`).

## Links & Test Instructions
- **YouTube Demo Video:** `<ADD_PUBLIC_YOUTUBE_URL>`
- **Forge Install Link:** `<ADD_FORGE_INSTALL_LINK>`
- **Test Instructions:** See [docs/README.md](./README.md) and [seed/SEED.md](../seed/SEED.md).

## Pre-Submit Checklist
- [ ] Video is under 4:30 and Public on YouTube
- [ ] Video link opens in an incognito/private window
- [ ] Forge install link tested on a second Atlassian site
- [ ] Devpost form complete and submitted before Dec 22, 6:00 PM IST
