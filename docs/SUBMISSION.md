# Ship Gate — Devpost Submission Draft

- **Title:** Ship Gate
- **Tagline:** Cross-product release readiness auditor across Jira, Confluence, and Teamwork Graph.
- **Category:** Apps for Software Teams
- **Bonus Prizes:**
  - Best Agents (`rovo:agent` + `rovo:skill` + `action`) — **verified live**
  - Best Atlassian MCP (`rovo:mcp` module deployed — check box only if verified in Rovo Studio)
  - Best Teamwork Graph (`requestTeamworkGraph` C6 code included — currently degrades cleanly into `checksSkipped`; do not claim live TWG unless persisted Cypher query is registered)

## Description
Ship Gate is a read-only Forge app that audits an unreleased Jira version across Jira, Confluence, and the Teamwork Graph and returns a deterministic verdict (`READY`, `AT_RISK`, or `BLOCKED`) with linked evidence for every finding. Teams can run the exact same audit from a Rovo agent (`Ship Gate`) or a Jira project page tab (`Ship Gate`), with the four read-only actions also exposed via `rovo:mcp` (`ship-gate-mcp`). Eligible for **Runs on Atlassian** — zero data stored, zero `asApp` calls, `19/19` unit tests passing.

## How It Meets the Technology Requirement
Built on the Atlassian Forge Node.js runtime (`nodejs22.x`) with `api.asUser()` exclusively:
- `jira:projectPage` (`ship-gate-page`) rendered natively with `@forge/react` UI Kit and `@forge/resolver` / `@forge/bridge`.
- Four `action` modules (`list-releases`, `get-readiness-verdict`, `get-spec-context`, `get-decisions`) backed by Jira Cloud REST v3 and Confluence Cloud REST v2.
- `rovo:agent` (`ship-gate-agent`) + `rovo:skill` (`ship-gate-playbook`) for evidence-backed release Q&A and spec-drift reasoning.
- `rovo:mcp` (`ship-gate-mcp`) exposing the four read-only audit actions as MCP tools.
- Teamwork Graph (`api.asUser().requestTeamworkGraph`) for unlinked-work detection (`C6`).

## Links & Test Instructions
- **YouTube Demo Video:** https://youtu.be/G87JGUnXd_0
- **Forge Install Link:** https://developer.atlassian.com/console/install/df9b291e-bfab-4e71-8f74-8f8474637e53?signature=AYABeL7Y5aaS8mljrA3nRxxCABQAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBwBpMqjdQTprSv9czNf7RmgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDMYHcQq6IgJGd3x4qAIBEIA7An5hhNsV0Vml1kQJ09g1Boyn96K9FUNGLUrXcKkvyPHE1MsEa2AkIP5feovwa3kqHI0ovuIpqmKS1AQAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgEz2tgnViaNQ9p77KBk%2BsBNAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMDe90hy48Wa5dvYqtAgEQgDsp5nooMJBu8zPRUXi09swL7jBvZdEhR%2Bz0iSOKEmSjsM9bPRJ3vkMv1kmslP%2BT%2BvAEW%2FrICsBKB7TASAAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAQxnCkdwfR8EwTdGPy62vyYAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzGE3YxQqznv%2BjTdl8CARCAO4Df3RChdg8KEIsR4aOKmlXAE5DQa44%2FTI1inXgiw4fnFe52lXUvVuzIqoHYXdNMr3g60Yk3Y9Qidv9NAgAAAAAMAAAQAAAAAAAAAAAAAAAAALwuXbFuT0aiB0KYwSZ9FOH%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADImEeDAO2ISR%2FqT7uzNDJTxlJerwhw%2FG%2FVZs5rQRk3dkKr7qZ82NUifoRimp%2BY0fAxZzwhd%2FtL4RZaZN0JKwNXHDZE%3D&product=confluence&product=jira
- **Test Instructions:** See [docs/README.md](./README.md) and [seed/SEED.md](../seed/SEED.md).

## Pre-Submit Checklist
- [ ] Video is under 4:30 and Public on YouTube
- [ ] Video link opens in an incognito/private window
- [ ] Forge install link tested on a second Atlassian site
- [ ] Devpost form complete and submitted before Dec 22, 6:00 PM IST
