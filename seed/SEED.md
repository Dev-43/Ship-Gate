# Ship Gate — Seed Data (`SEED.md`)

Create these items by hand in your Forge dev site UI (Jira + Confluence) before running acceptance tests or recording the demo.

---

## 1. Jira Project & Version
- **Project Key:** `SHIP`
- **Project Name:** `Ship Gate Demo` (Scrum or Kanban)
- **Version:** `v2.1` (Unreleased)
- **Version Description (paste both lines, replacing with your real Confluence page URLs):**
```text
Spec: https://<your-site>.atlassian.net/wiki/spaces/SHIPDOCS/pages/<SPEC_PAGE_ID>/v2.1+Release+Spec
Decisions: https://<your-site>.atlassian.net/wiki/spaces/SHIPDOCS/pages/<DECISIONS_PAGE_ID>/Decision+Log
```

---

## 2. Confluence Space (`SHIPDOCS`)

### Page 1: `v2.1 Release Spec`
**Heading: `In scope`**
- `R1 Dashboard export (CSV)`
- `R2 Role-based access`
- `R3 Email notifications`
- `R4 Audit log`
- `R5 Search filters`

**Heading: `Out of scope`**
- `Single sign-on login — keywords: sso, single sign-on`
- `PDF export — keywords: pdf`
- `Mobile app — keywords: mobile`

### Page 2: `Decision Log`
| ID | Decision | Status | Keywords |
|----|----------|--------|----------|
| D1 | Drop SSO from v2.1, revisit in v2.2 | Active | sso |
| D2 | Export CSV only, no PDF | Active | pdf |
| D3 | Defer the mobile app | Active | mobile |
| D4 | Use weekly digests for email | Superseded | digest |

---

## 3. Jira Issues (all with `fixVersion: v2.1`)

| Ref | Key (fill real key) | Summary | Status | Assignee | Labels | Links | Confluence Link |
|-----|---------------------|---------|--------|----------|--------|-------|-----------------|
| I1 | `SHIP-101` | `[R1] Dashboard CSV export` | Done | you | | | Linked to `v2.1 Release Spec` |
| I2 | `SHIP-102` | `[R2] Role-based access` | In Progress | you | | | None |
| I3 | `SHIP-103` | `[R3] Email notifications` | Done | you | | | Linked to `v2.1 Release Spec` |
| I4 | `SHIP-104` | `Add SSO login` | In Progress | you | | | None |
| I5 | `SHIP-105` | `Export report as PDF` | To Do | you | | | None |
| I6 | `SHIP-106` | `[R5] Search filters` | To Do | *(Unassigned)* | | | None |
| I7 | `SHIP-107` | `Polish settings page` | To Do | you | | `is blocked by` I2 | None |
| I8 | `SHIP-108` | `Fix typo in footer` | Done | you | | | None |

*(Requirement `R4` Audit log deliberately has NO issue.)*

---

## 4. Expected Findings (`BLOCKED`)

| Finding ID | Check | Severity | Issue / Target | Reason |
|------------|-------|----------|----------------|--------|
| `C1:SHIP-102` | C1 | blocker | `SHIP-102` | Open (`In Progress`) |
| `C1:SHIP-104` | C1 | blocker | `SHIP-104` | Open (`In Progress`) |
| `C1:SHIP-105` | C1 | blocker | `SHIP-105` | Open (`To Do`) |
| `C1:SHIP-106` | C1 | blocker | `SHIP-106` | Open (`To Do`) |
| `C1:SHIP-107` | C1 | blocker | `SHIP-107` | Open (`To Do`) |
| `C3:SHIP-107:SHIP-102` | C3 | blocker | `SHIP-107` | Blocked by unresolved `SHIP-102` |
| `C4:SHIP-104` | C4 | blocker | `SHIP-104` | Matches out-of-scope keyword `sso` |
| `C4:SHIP-105` | C4 | blocker | `SHIP-105` | Matches out-of-scope keyword `pdf` |
| `C5:SHIP-104:D1` | C5 | blocker | `SHIP-104` | Conflicts with Active decision `D1` |
| `C5:SHIP-105:D2` | C5 | blocker | `SHIP-105` | Conflicts with Active decision `D2` |
| `C2:SHIP-106` | C2 | warning | `SHIP-106` | Unassigned open issue |
| `C4:R4` | C4 | warning | `R4` | Requirement `R4` has no issue |
| `C6:*` | C6 | info | Unlinked issues | Not connected to Confluence in TWG (if C6 enabled) |

*(Superseded `D4` produces no finding.)*

---

## 5. Fix Steps (`BLOCKED` → `READY`)
1. Remove `fixVersion` `v2.1` from `I4` (`SHIP-104`) and `I5` (`SHIP-105`) (move to `v2.2`).
2. Move `I6` (`SHIP-106`) to `v2.2` (and cover `R5` or move `R5` out of `v2.1` scope if needed).
3. Transition `I2` (`SHIP-102`) to `Done`.
4. Transition `I7` (`SHIP-107`) to `Done`.
5. Create issue `[R4] Audit log` as `Done` with `fixVersion: v2.1`.

**Expected Result After Fixes:** `READY` with `0` blockers and `0` warnings (only `C6` info items may remain, which do not affect `READY`).
