const api = require('@forge/api');

let cachedBaseUrl = '';

function defaultRequestJira(path, options) {
  return api.asUser().requestJira(path, options);
}

function escapeJql(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function extractBaseUrl(selfUrl) {
  if (!selfUrl || typeof selfUrl !== 'string') return '';
  try {
    const parsed = new URL(selfUrl);
    // Forge API gateway returns api.atlassian.com/ex/jira/<cloudId>, not the browser site URL.
    if (!parsed.origin || parsed.origin === 'null' || parsed.hostname === 'api.atlassian.com') return '';
    cachedBaseUrl = parsed.origin;
    return parsed.origin;
  } catch {
    return '';
  }
}

async function resolveSiteBaseUrl(requestJira = defaultRequestJira) {
  if (cachedBaseUrl) return cachedBaseUrl;
  try {
    const res = await requestJira(api.route`/rest/api/3/serverInfo`);
    if (res.ok) {
      const info = await res.json();
      return extractBaseUrl(info?.baseUrl);
    }
  } catch {
    // Fall back to relative /browse/<key> if serverInfo fails
  }
  return '';
}

function getIssueUrl(key, selfUrl) {
  const base = extractBaseUrl(selfUrl) || cachedBaseUrl;
  const projectKey = String(key || '').split('-')[0];
  const path = /^[A-Z][A-Z0-9_]*-\d+$/i.test(String(key || ''))
    ? `/jira/software/projects/${projectKey}/issues/${key}`
    : `/browse/${key}`;
  return base ? `${base}${path}` : path;
}

function adfToPlainText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (typeof node.text === 'string') return node.text;
  if (node.type === 'hardBreak') return '\n';
  if (!Array.isArray(node.content)) return '';

  const containerTypes = new Set(['doc', 'bulletList', 'orderedList', 'table']);
  const parts = node.content.map((child) => adfToPlainText(child)).filter(Boolean);
  return containerTypes.has(node.type) ? parts.join('\n') : parts.join('');
}

async function getVersion(projectKey, versionName, requestJira = defaultRequestJira) {
  if (!projectKey || !versionName) return null;
  const res = await requestJira(api.route`/rest/api/3/project/${projectKey}/versions`);
  if (!res.ok) {
    throw new Error(`Jira versions request failed (HTTP ${res.status})`);
  }
  const versions = await res.json();
  const match = Array.isArray(versions) ? versions.find((v) => v.name === versionName) : null;
  if (!match) return null;

  extractBaseUrl(match.self);
  return {
    id: String(match.id),
    name: match.name,
    description: match.description || '',
    released: Boolean(match.released),
    releaseDate: match.releaseDate || null
  };
}

async function getVersionIssues(projectKey, versionName, requestJira = defaultRequestJira) {
  if (!projectKey || !versionName) return [];
  await resolveSiteBaseUrl(requestJira);
  const jql = `project = "${escapeJql(projectKey)}" AND fixVersion = "${escapeJql(versionName)}"`;
  const fields = ['summary', 'status', 'priority', 'assignee', 'labels', 'description', 'issuelinks'];
  const issues = [];
  let nextPageToken;

  do {
    const body = { jql, fields, maxResults: 100 };
    if (nextPageToken) body.nextPageToken = nextPageToken;

    const res = await requestJira(api.route`/rest/api/3/search/jql`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      throw new Error(`Jira issue search failed (HTTP ${res.status})`);
    }
    const data = await res.json();
    for (const raw of data.issues || []) {
      const f = raw.fields || {};
      const desc = adfToPlainText(f.description).trim().slice(0, 1500);
      issues.push({
        id: String(raw.id),
        key: raw.key,
        summary: f.summary || '',
        status: f.status?.name || 'Unknown',
        statusCategory: f.status?.statusCategory?.key || 'new',
        priority: f.priority?.name || null,
        assignee: f.assignee?.displayName || null,
        labels: Array.isArray(f.labels) ? f.labels : [],
        description: desc,
        issuelinks: Array.isArray(f.issuelinks) ? f.issuelinks : [],
        url: getIssueUrl(raw.key, raw.self)
      });
    }
    nextPageToken = data.nextPageToken || null;
  } while (nextPageToken);

  return issues;
}

async function listUnreleasedVersions(projectKey, requestJira = defaultRequestJira) {
  if (!projectKey) return [];
  const res = await requestJira(api.route`/rest/api/3/project/${projectKey}/versions`);
  if (!res.ok) {
    throw new Error(`Jira versions request failed (HTTP ${res.status})`);
  }
  const versions = await res.json();
  const unreleased = (Array.isArray(versions) ? versions : []).filter((v) => !v.released);

  const summaries = [];
  for (const v of unreleased) {
    extractBaseUrl(v.self);
    const issues = await getVersionIssues(projectKey, v.name, requestJira);
    const issueDone = issues.filter((i) => i.statusCategory === 'done').length;
    summaries.push({
      versionId: String(v.id),
      versionName: v.name,
      released: false,
      releaseDate: v.releaseDate || null,
      issueTotal: issues.length,
      issueDone
    });
  }
  return summaries;
}

module.exports = {
  adfToPlainText,
  extractBaseUrl,
  getIssueUrl,
  getVersion,
  getVersionIssues,
  listUnreleasedVersions,
  resolveSiteBaseUrl
};
