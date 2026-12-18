// Cypher query (register via Teamwork Graph API before deploying):
// MATCH (i:JiraIssue)-[:MENTIONED_IN|LINKED_TO|RELATED_TO]-(p:ConfluencePage)
// WHERE i.id IN $issueIds
// RETURN DISTINCT i.id AS linkedIssueId

const api = require('@forge/api');
const { getIssueUrl } = require('./jira');

const BATCH_SIZE = 25;

function defaultRequestGraph(query, variables) {
  return api.asUser().requestTeamworkGraph(api.route`/gateway/api/v1/teamwork-graph/cypher`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ query, variables })
  });
}

const CYPHER_QUERY = [
  'MATCH (i:JiraIssue)-[:MENTIONED_IN|LINKED_TO|RELATED_TO]-(p:ConfluencePage)',
  'WHERE i.id IN $issueIds',
  'RETURN DISTINCT i.id AS linkedIssueId'
].join(' ');

async function checkUnlinkedWork(issues, requestGraph = defaultRequestGraph) {
  if (!Array.isArray(issues) || issues.length === 0) {
    return { findings: [], skippedReason: null };
  }

  try {
    const linkedIds = new Set();
    for (let i = 0; i < issues.length; i += BATCH_SIZE) {
      const batch = issues.slice(i, i + BATCH_SIZE);
      const issueIds = batch.map((iss) => String(iss.id || iss.key));
      const res = await requestGraph(CYPHER_QUERY, { issueIds });
      if (!res || !res.ok) {
        return {
          findings: [],
          skippedReason: `Teamwork Graph unavailable (HTTP ${res?.status ?? 'unknown'})`
        };
      }
      const data = await res.json();
      for (const row of data?.results || data?.rows || []) {
        const id = row?.linkedIssueId ?? row?.id;
        if (id) linkedIds.add(String(id));
      }
    }

    const findings = issues
      .filter((iss) => !linkedIds.has(String(iss.id || iss.key)))
      .map((iss) => ({
        id: `C6:${iss.key}`,
        checkId: 'C6',
        severity: 'info',
        title: `${iss.key} is not connected to any Confluence page`,
        detail: `${iss.key} has no recorded link to any Confluence page in the Teamwork Graph.`,
        evidence: [
          {
            type: 'jira-issue',
            ref: iss.key,
            label: iss.summary || iss.key,
            url: iss.url || getIssueUrl(iss.key),
            quote: null
          }
        ],
        source: 'deterministic'
      }));

    return { findings, skippedReason: null };
  } catch (err) {
    return {
      findings: [],
      skippedReason: err?.message || 'Teamwork Graph query failed'
    };
  }
}

module.exports = {
  CYPHER_QUERY,
  checkUnlinkedWork
};
