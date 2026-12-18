# BUILD.md — Ship Gate
> ⚠️ AGENT INSTRUCTIONS: Build ONLY what is listed here. Do not add features, do not infer requirements, do not improve on the spec. If something is unclear, output a comment `// UNCLEAR: [question]` and stop. Do not proceed past unclear points.

## Project Overview
Ship Gate is a Forge app (Software Teams track, Codegeist 2026) that audits a Jira version (release) across Jira, Confluence and the Teamwork Graph and returns a verdict: READY, AT_RISK or BLOCKED, with linked evidence for every finding. Its differentiator versus existing Jira-only release-readiness apps is cross-product checking: Confluence spec drift, ignored decisions, and work not connected to any Confluence page in the Teamwork Graph. The same check logic is exposed three ways: a Rovo agent, a Jira project page, and a Rovo MCP tool set. The app is read-only and stores no data.

Target bonus prizes: Best Agents (rovo:agent + rovo:skill + action), Best Atlassian MCP (rovo:mcp), Best Teamwork Graph (consumes TWG API). Marketplace is OUT OF SCOPE.

Hard deadline: Dec 22, 2026 12:00pm PT (= Dec 23, 1:30am IST). Internal submit target: Dec 22, 6pm IST.

## Tech Stack
- Forge platform, Node.js runtime = the default that `forge create` generates. Do not change it.
- UI: Forge UI Kit (native render) with @forge/react. NOT Custom UI.
- Backend SDKs: @forge/api (requestJira, requestConfluence, requestTeamworkGraph via api.asUser()), @forge/resolver.
- Frontend SDK: @forge/bridge (only for invoking resolvers and, if verified, the Rovo bridge API to open the agent chat).
- No other npm packages. No database. No Forge storage. No Forge LLM calls (no credits provided).
- All API calls run as the invoking user (asUser). Never asApp.
- Forge CLI latest, Node 20+ locally.

## Product Scope: the six checks (LOCKED)
| ID | Name | Source | Severity | Deterministic? |
|----|------|--------|----------|----------------|
| C1 | Open work | Jira | blocker | yes |
| C2 | Unowned open work | Jira | warning | yes |
| C3 | Blocked by unresolved issue | Jira issue links | blocker | yes |
| C4 | Spec drift | Jira + Confluence spec page | blocker (scope contradiction) / warning (uncovered requirement) | yes (keyword and ID rules); agent adds reasoning on top |
| C5 | Ignored decisions | Jira + Confluence decision log | blocker | yes (keyword rules); agent adds reasoning on top |
| C6 | Unlinked work | Teamwork Graph | info | yes, if TWG query works; else SKIPPED |

Verdict rule (exact):
- BLOCKED if at least one finding has severity "blocker".
- Else AT_RISK if at least one finding has severity "warning".
- Else READY. Findings with severity "info" never change the verdict.

## Conventions the app relies on (what makes the checks deterministic)
1. The Jira version DESCRIPTION contains two lines, exactly in this form, each followed by a full Confluence page URL:
   - `Spec: <url>`
   - `Decisions: <url>`
2. The Spec page has a heading "In scope" followed by a list or table of requirements, each starting with an ID of the form R1, R2, R3... (e.g. "R1 — Dashboard export"). It has a heading "Out of scope" followed by a list where each item ends with `keywords: word1, word2`.
3. A Jira issue covers requirement Rn if its summary starts with "[Rn]" OR it has the label "req-Rn".
4. The Decisions page has one table with columns: ID | Decision | Status | Keywords. Status is "Active" or "Superseded". Only "Active" rows are enforced. Keywords is a comma-separated list.
5. A keyword matches an issue if it appears as a whole word, case-insensitive, in the issue summary or any of its labels.

## Shared Contracts (ALL agents must honor these)

### Data Models
**Finding**
| Field | Type | Rules |
|-------|------|-------|
| id | string | `<checkId>:<stable key>`, e.g. "C4:SHIP-104" |
| checkId | string | one of C1..C6 |
| severity | string | "blocker", "warning" or "info" |
| title | string | max 100 chars, plain English |
| detail | string | one or two sentences explaining WHY, plain English |
| evidence | Evidence[] | at least one entry |
| source | string | "deterministic" (agent-added findings are never returned by actions) |

**Evidence**
| Field | Type | Rules |
|-------|------|-------|
| type | string | "jira-issue" or "confluence-page" |
| ref | string | issue key, or Confluence page id |
| label | string | issue summary, or page title |
| url | string | absolute browser URL |
| quote | string or null | short excerpt (max 160 chars) of the matching spec/decision text, else null |

**ReadinessReport**
| Field | Type | Rules |
|-------|------|-------|
| projectKey | string | |
| versionName | string | |
| versionId | string | |
| generatedAt | string | ISO 8601 UTC |
| verdict | string | "READY", "AT_RISK" or "BLOCKED" |
| counts | object | { blocker: number, warning: number, info: number } |
| findings | Finding[] | sorted blocker, then warning, then info; then by checkId |
| checksRun | string[] | check IDs that ran |
| checksSkipped | object[] | each { checkId: string, reason: string } |
| issueTotal | number | issues in the version |

**ReleaseSummary** { versionId: string, versionName: string, released: boolean, releaseDate: string or null, issueTotal: number, issueDone: number }

**SpecContext** { versionName, specPage: { id, title, url }, requirements: [{ id, text }], outOfScope: [{ text, keywords: string[] }], issues: [{ key, summary, status, assignee: string or null, labels: string[], url, description: string (max 1500 chars) }] }

**Decision** { id: string, decision: string, status: "Active" or "Superseded", keywords: string[], pageId: string, pageUrl: string }

### Actions (names are FROZEN; these are the only four actions in the app)
| Action key | Function key | Inputs (all strings, all required) | Output | Exposed as MCP tool | Owner |
|------------|--------------|-----------------------------------|--------|---------------------|-------|
| list-releases | list-releases-fn | projectKey | ReleaseSummary[] (unreleased versions only) | yes | Lane A |
| get-readiness-verdict | get-readiness-verdict-fn | projectKey, versionName | ReadinessReport | yes | Lane A (calls Lane D's graph check) |
| get-spec-context | get-spec-context-fn | projectKey, versionName | SpecContext | yes | Lane A |
| get-decisions | get-decisions-fn | projectKey, versionName | Decision[] | yes | Lane A |

Error behavior for every action (exact): if the version is not found, return an object { error: "VERSION_NOT_FOUND", message: "Version <name> not found in project <key>" }. If the version description lacks a Spec line, C4 and C5 are listed in checksSkipped with reason "No Spec URL in version description". If the Decisions line is missing, only C5 is skipped with reason "No Decisions URL in version description". If a Confluence page cannot be read (HTTP error), skip the affected check with reason "Confluence page unreadable (HTTP <status>)". An action never throws to the caller for these cases.

### Resolver functions (frontend → backend, owner Lane C)
| Resolver key | Input | Output |
|--------------|-------|--------|
| getReleases | { projectKey } | ReleaseSummary[] |
| getReport | { projectKey, versionName } | ReadinessReport or the error object above |
Resolvers call the same library functions as the actions. They do not call the actions over HTTP.

### Manifest module keys (FROZEN)
| Module type | Key |
|-------------|-----|
| jira:projectPage | ship-gate-page |
| action | list-releases, get-readiness-verdict, get-spec-context, get-decisions |
| rovo:agent | ship-gate-agent |
| rovo:skill | ship-gate-playbook |
| rovo:mcp | ship-gate-mcp |

### OAuth scopes (declare in manifest permissions.scopes; Lane A owns the list)
- read:jira-work
- read:jira-user
- read:confluence-content.all (if the Confluence call is rejected with a scope error, use the exact scope named in the error, and note it in INTEGRATION.md)
- Teamwork Graph scopes, Lane D adds them after verifying names in the Teamwork Graph docs (known example: read:graph:issue:jira; Confluence equivalent read:graph:confluence).
After any scope change: `forge deploy` then `forge install --upgrade` on the demo site.

### Environment variables
None. The app has no secrets and no env vars. Do not add any.

### File Structure (root)
```
ship-gate/
├── manifest.yml                         (owner: Lane A; each lane edits ONLY its own module blocks)
├── package.json
├── src/
│   ├── actions/
│   │   ├── list-releases.js             (Lane A)
│   │   ├── get-readiness-verdict.js     (Lane A)
│   │   ├── get-spec-context.js          (Lane A)
│   │   └── get-decisions.js             (Lane A)
│   ├── lib/
│   │   ├── jira.js                      (Lane A)  version + issue + link fetching
│   │   ├── confluence.js                (Lane A)  page fetch + parse spec and decisions
│   │   ├── checks.js                    (Lane A)  C1-C5 pure functions
│   │   ├── verdict.js                   (Lane A)  assemble ReadinessReport
│   │   └── graph.js                     (Lane D)  C6 via Teamwork Graph
│   ├── resolvers/
│   │   └── index.js                     (Lane C)
│   └── frontend/
│       └── index.jsx                    (Lane C)
├── skills/
│   └── ship-gate-playbook/
│       └── SKILL.md                     (Lane B)
├── seed/
│   └── SEED.md                          (Lane E)
└── docs/
    ├── README.md                        (Lane E)
    ├── DEMO_SCRIPT.md                   (Lane E)
    └── SUBMISSION.md                    (Lane E)
```

## Team Overview
| Teammate | Role | Owns | Integrates With |
|----------|------|------|-----------------|
| Devesh (solo, using AI agents per lane) | Lane A: Actions and checks | src/actions/*, src/lib/* except graph.js, manifest scopes and action modules | All lanes consume Lane A's frozen contracts |
| Devesh | Lane B: Rovo agent and skill | rovo:agent and rovo:skill blocks, skills/ship-gate-playbook/SKILL.md | Calls Lane A actions |
| Devesh | Lane C: UI | jira:projectPage block, src/resolvers, src/frontend | Calls Lane A lib via resolvers |
| Devesh | Lane D: MCP and Teamwork Graph | rovo:mcp block, src/lib/graph.js, TWG scopes | Lane A's verdict calls graph.js |
| Devesh | Lane E: Seed data, docs, demo, submission | seed/, docs/ | Needs all lanes working |

## Schedule (IST, solo; dates are fixed)
| Date | Goal | Gate |
|------|------|------|
| Dec 15–16 | Dev site, CLI, skeleton app deployed, Lane D day-1 tests (TWG query, MCP toggle), Lane E seed data created | End of Dec 16: TWG and external-MCP go/no-go (see Fallbacks) |
| Dec 17 | Lane A: C1–C3 + verdict + list-releases working | Action returns a valid ReadinessReport on seed data |
| Dec 18 | Lane A: C4, C5 + get-spec-context + get-decisions. Lane B starts | |
| Dec 19 | Lane B agent working end to end. Lane C UI working. Lane D finalised | FEATURE FREEZE at end of Dec 19 |
| Dec 20 | Integration, bug fixes only, full demo rehearsal | Demo path runs clean twice in a row |
| Dec 21 | Record video, finish README, create install link, fill Devpost form as draft | |
| Dec 22 | Buffer. Final checks. SUBMIT by 6pm IST | |

## Fallbacks (LOCKED)
1. If Teamwork Graph querying is not working by end of Dec 16: C6 is removed from checksRun, reported in checksSkipped, and the Teamwork Graph bonus is NOT claimed. Nothing else changes.
2. If the external MCP endpoint is not working by end of Dec 16: keep the rovo:mcp module (tools still work in Rovo Studio), do NOT claim external-client use in the video, still submit for the MCP bonus on the basis of the rovo:mcp module only if Rovo Studio use works; otherwise drop the MCP bonus.
3. Agent reasoning on top of deterministic findings is optional polish. The deterministic verdict is the source of truth. If agent reasoning is unreliable, the agent only explains the action's output.
4. If the version page cannot host UI (it cannot: no Forge module exists for it), the project page is the UI. This is already the plan.

## Out of scope (LOCKED, do not build)
Bitbucket or any PR/deploy check; Slack or email alerts; release notes generation; trend or history charts; auto-fixing or writing to Jira/Confluence; Marketplace listing; Forge storage; Forge LLM calls; authentication or settings screens; multiple-project dashboards; any feature not in this file.

## DO NOT Section (applies to all agents)
- Do not add any feature not listed in this document
- Do not change shared contract definitions (data models, action keys, module keys, resolver keys)
- Do not rename files or folders
- Do not install packages not listed in the tech stack
- Do not use your own judgment to "improve" the code
- Do not write to Jira or Confluence (read-only app)
- Do not call any external (non-Atlassian) network host
- Do not use asApp; always asUser
