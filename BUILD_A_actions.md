# BUILD_A_actions.md — Lane A: Actions and Checks
> ⚠️ AGENT INSTRUCTIONS: Build ONLY what is listed here. Do not add features, do not infer requirements, do not improve on the spec. If something is unclear, output a comment `// UNCLEAR: [question]` and stop. Do not proceed past unclear points.
> Read BUILD.md first. Its contracts, conventions, verdict rule and DO NOT section override anything here.

## Your scope
Everything under src/actions/* and src/lib/* EXCEPT src/lib/graph.js (Lane D). You also own manifest.yml: the skeleton, the four action modules, the permissions scopes. Other lanes edit only their own module blocks in it.

## Day-1 task (Dec 15–16): skeleton first
1. Create the Forge app from the Jira "project page" UI Kit template, name `ship-gate`.
2. Stub ALL module keys from BUILD.md (jira:projectPage, four actions, rovo:agent, rovo:skill, rovo:mcp) so other lanes can fill their blocks without touching yours. Stubs must pass `forge lint`.
3. Add scopes from BUILD.md. Deploy and install on the demo site (`forge install --demo-site` per the Codegeist page).

## Libraries

### src/lib/jira.js
Functions (all take the project key / version name as plain strings):
- getVersion(projectKey, versionName): find the version in the project's versions; return { id, name, description, released, releaseDate } or null.
- getVersionIssues(projectKey, versionName): all issues with that fixVersion (use the current Jira JQL search endpoint named in the Jira Cloud REST docs; page through all results). Fields needed: key, summary, status name, status category key, priority name, assignee display name or null, labels, description (convert ADF to plain text; max 1500 chars), issuelinks.
- getIssueUrl(key): `<site base URL>/browse/<key>`. Get the base URL from the API response `self` or the Forge context; do not hardcode a site.
- listUnreleasedVersions(projectKey): versions where released is false, each with issueTotal and issueDone (done = status category "done").

### src/lib/confluence.js
- extractPageUrls(versionDescription): returns { specUrl, decisionsUrl } by finding the lines `Spec:` and `Decisions:` (convention 1 in BUILD.md). Extract the numeric page id with the pattern `/pages/<digits>`.
- getPage(pageId): Confluence REST v2 get-page-by-id with body-format storage; return { id, title, url, bodyText }. Convert storage format to structured text keeping headings, list items and table rows (a simple tag-based converter; no extra packages).
- parseSpec(page): returns { requirements: [{id, text}], outOfScope: [{text, keywords}] } using convention 2.
- parseDecisions(page): returns Decision[] using convention 4 (all rows; status carried through).

### src/lib/checks.js (pure functions; take already-fetched data; no network calls)
- checkOpenWork(issues): C1. One finding per issue whose status category is not "done". Severity blocker. Title: "<KEY> is still open (<status>)". Evidence: the issue.
- checkUnowned(issues): C2. One finding per open issue with null assignee. Severity warning.
- checkBlocked(issues): C3. One finding per issue that has an inward "is blocked by" link to an issue that is not done. Severity blocker. Evidence: both issues. Only report when the blocking issue is in the same fixVersion or is not done; use the link data returned with the issue.
- checkSpecDrift(issues, spec): C4.
  a. For each out-of-scope item and each issue (any status): if any keyword matches the issue (convention 5), one blocker finding: "<KEY> builds something the spec dropped". Evidence: the issue and the spec page with quote = the out-of-scope line.
  b. For each requirement Rn: if no issue covers it (convention 3), one warning finding: "Requirement Rn has no issue". Evidence: the spec page with quote = the requirement text.
- checkDecisions(issues, decisions): C5. For each Active decision and each issue: keyword match, one blocker finding: "<KEY> conflicts with decision <ID>". Evidence: the issue and the decision page with quote = the decision text. Superseded decisions are ignored.
- De-duplication: if the same issue triggers C4a and C5 for the same keyword, keep both (different evidence), do not merge.

### src/lib/verdict.js
- buildReport({ projectKey, version, issues, findings, checksRun, checksSkipped }): applies the exact verdict rule from BUILD.md, computes counts, sorts findings, stamps generatedAt. Returns a ReadinessReport exactly as specified.

## Actions
- list-releases: input projectKey. Output ReleaseSummary[].
- get-readiness-verdict: input projectKey, versionName. Runs C1–C5 always (subject to skip rules in BUILD.md), then calls Lane D's graph.js for C6 inside a try/catch: any failure or missing module output = C6 in checksSkipped with the error reason. Never let C6 failure affect the rest.
- get-spec-context: input projectKey, versionName. Returns SpecContext (all issues in the version with descriptions).
- get-decisions: input projectKey, versionName. Returns Decision[] (all rows including Superseded).

Each action's manifest block needs: key, name, function key, a plain-English description written for an AI agent (what it does, when to call it), and the exact input schema from BUILD.md (all strings, all required, each with a description). Descriptions matter because the agent and MCP clients choose tools from them.

## Acceptance criteria (test on the seed data from Lane E)
1. list-releases for project SHIP returns v2.1 with correct counts.
2. get-readiness-verdict on seeded v2.1 returns BLOCKED and the exact finding set listed in seed/SEED.md "Expected findings" table (same IDs, same severities).
3. After running the "Fix steps" in SEED.md, the same call returns READY with zero blocker and zero warning findings.
4. A nonexistent version returns the VERSION_NOT_FOUND object, not an exception.
5. Removing the Spec line from the version description makes C4 and C5 appear in checksSkipped and the rest still runs.
6. All actions run as the user; no asApp anywhere (search the code).

## DO NOT
Anything in BUILD.md DO NOT, plus: do not add caching; do not write to Jira/Confluence; do not add a fifth action; do not change finding ID formats; do not add "smart" matching (stemming, fuzzy) beyond the whole-word case-insensitive rule.
