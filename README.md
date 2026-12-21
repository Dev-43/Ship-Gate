# Ship Gate

**Cross-product release readiness auditor across Jira, Confluence, and Teamwork Graph.**  
Built on **Atlassian Forge** (`nodejs22.x`, UI Kit, Rovo Agent & Skill, MCP, `api.asUser()` only) for **Codegeist 2026** (*Apps for Software Teams*).  
Eligible for **Runs on Atlassian** • **Read-only** • **Zero data stored**.

---

## Demo Video
Watch the 2m 14s demo: https://youtu.be/G87JGUnXd_0

## Screenshots

| Jira Project Page (`BLOCKED`) | Rovo Agent (`BLOCKED` + Refusal) |
| :---: | :---: |
| ![Ship Gate UI BLOCKED](docs/screenshots/jira-ui-blocked.png) | ![Ship Gate Rovo Agent BLOCKED](docs/screenshots/rovo-agent-blocked.png) |

### Full `BLOCKED` → `READY` Flip (UI + Rovo Agent Side-by-Side)
![Ship Gate READY side by side](docs/screenshots/ready-side-by-side.png)

---

## What It Checks
- **C1 — Open work (`blocker`):** Flags any issue whose status category is not `Done`.
- **C2 — Unowned open work (`warning`):** Flags open issues with no assignee.
- **C3 — Blocked by unresolved issue (`blocker`):** Flags active `is blocked by` links pointing to unresolved issues.
- **C4 — Spec drift (`blocker` / `warning`):** Flags issues matching Confluence *Out of scope* keywords (`blocker`) and *In scope* requirements (`R1`…`Rn`) with no covering issue (`warning`).
- **C5 — Ignored decisions (`blocker`):** Flags issues matching keywords from `Active` rows in the Confluence Decision Log (`Superseded` rows are ignored).
- **C6 — Unlinked work (`info`):** Queries the Teamwork Graph via `api.asUser().requestTeamworkGraph` to flag issues not linked to any Confluence page (degrades gracefully into `checksSkipped` if unavailable).

## Architecture
- **`jira:projectPage` (`ship-gate-page`):** Native `@forge/react` UI Kit page calling `@forge/resolver` (`getReleases`, `getReport`).
- **`rovo:agent` (`ship-gate-agent`) + `rovo:skill` (`ship-gate-playbook`):** Explains verdicts with linked evidence and refuses to override the deterministic verdict.
- **4 Read-Only `action` Modules:** `list-releases`, `get-readiness-verdict`, `get-spec-context`, `get-decisions`.
- **`rovo:mcp` (`ship-gate-mcp`):** Exposes the four read-only actions as MCP tools.
- **Zero Storage / Zero `asApp`:** Every API call runs strictly as the invoking user (`api.asUser()`).

## Documentation & Verification
- **Judge install & usage guide:** [docs/README.md](docs/README.md)
- **Seed data & expected findings:** [seed/SEED.md](seed/SEED.md)
- **Devpost submission copy:** [docs/SUBMISSION.md](docs/SUBMISSION.md)
- **Demo script:** [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md)

```bash
npm test   # 19/19 unit tests passing (node:test, zero extra packages)
```
