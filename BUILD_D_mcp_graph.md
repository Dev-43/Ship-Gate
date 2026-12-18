# BUILD_D_mcp_graph.md — Lane D: Rovo MCP and Teamwork Graph
> ⚠️ AGENT INSTRUCTIONS: Build ONLY what is listed here. Do not add features, do not infer requirements, do not improve on the spec. If something is unclear, output a comment `// UNCLEAR: [question]` and stop. Do not proceed past unclear points.
> Read BUILD.md first.

## Your scope
1. The rovo:mcp block (key ship-gate-mcp) in manifest.yml.
2. src/lib/graph.js (check C6).
3. Teamwork Graph scopes (you tell Lane A which to add, or add them yourself in the permissions block).

Both items are Preview features. Day 1 is a feasibility test; the go/no-go is at the end of Dec 16 (see BUILD.md Fallbacks).

## Part 1: MCP
- Module key ship-gate-mcp. Only ONE rovo:mcp module is allowed per app.
- Exposes exactly these four existing actions as tools: list-releases, get-readiness-verdict, get-spec-context, get-decisions. No new tools.
- Tool names and descriptions come from the action definitions (Lane A). If the MCP module needs its own descriptions, copy Lane A's.
- Day-1 test (Dec 15–16): (a) the tools are visible and callable from a Rovo Studio agent; (b) check the external endpoint. Per docs, an admin must enable tool exposure for the installation; do this on the demo site and record the exact click path for docs/README.md. If the external endpoint refuses to list tools after enabling, note the error text and apply Fallback 2 in BUILD.md. Do not burn more than 2 hours on it.
- Acceptance: from Rovo Studio, calling get-readiness-verdict for SHIP / v2.1 returns the same ReadinessReport as the action. If external access works: an external MCP client lists the four tools and calls get-readiness-verdict successfully (screenshot for the submission).

## Part 2: Teamwork Graph check C6 (Unlinked work)
Definition (locked): an issue in the version is "unlinked" if the Teamwork Graph shows no relationship from that issue to any Confluence page. Severity: info. One finding per unlinked issue. Title: "<KEY> is not connected to any Confluence page". Evidence: the issue only.

### graph.js contract
- Export one function: checkUnlinkedWork(issues) where issues is the array already fetched by Lane A (needs issue keys and Jira issue ids). It returns { findings: Finding[], skippedReason: string or null }.
- It calls the Teamwork Graph API through the Forge TWG request method (asUser). Per the docs, the Cypher query must be REGISTERED first and given time to propagate before it can be used; do the registration on Dec 15 so it is ready by Dec 16. Record the query name and registration steps in docs/README.md.
- The query shape is not known in advance. Day-1 task: read the Teamwork Graph docs and the Cypher query examples, find how a Jira issue relates to Confluence pages in the graph, and write the single query that returns, for a list of issue ids, which have at least one related Confluence page. Put the final query text in a comment at the top of graph.js. If the schema does not expose such a relationship: `// UNCLEAR: no issue-to-page relationship found in TWG`, set skippedReason, and apply Fallback 1.
- On ANY error (not registered, not propagated, scope missing, non-200): return { findings: [], skippedReason: "<short reason>" } and never throw.
- Batch size: query all issues of the version in one request if allowed; otherwise batches of 25.

### Scopes
Verify exact scope names in the Teamwork Graph docs (known example: read:graph:issue:jira; a Confluence page equivalent is likely needed). Add only what the query needs.

### Seed needs (tell Lane E)
For C6 to show something, at least one seeded issue must have a Confluence link (mention the issue key on a Confluence page, or use a Jira remote link) and at least one must have none. The graph may take time to reflect new links, so Lane E creates them by Dec 16.

## Acceptance criteria
1. C6 returns the expected "info" findings from SEED.md; unlinked issues listed, linked ones absent.
2. With the scope removed (test once), get-readiness-verdict still returns a full report with C6 in checksSkipped, no crash.
3. The graph call counts as a real consumption of the Teamwork Graph API (needed for the bonus). Capture a screenshot or log line showing the request for the submission.
4. MCP tools callable from Rovo Studio.

## DO NOT
Anything in BUILD.md DO NOT, plus: do not ingest or write data into the graph (no connector); do not add a fifth MCP tool; do not make C6 affect the verdict; do not spend more than the day-1 window on either Preview feature before the go/no-go.
