const { getVersion, getVersionIssues } = require('./jira');
const { extractPageUrls, getPage, parseDecisions, parseSpec } = require('./confluence');
const { checkBlocked, checkDecisions, checkOpenWork, checkSpecDrift, checkUnowned } = require('./checks');

const SEVERITY_ORDER = { blocker: 0, warning: 1, info: 2 };

function buildReport({ projectKey, version, issues, findings, checksRun, checksSkipped }) {
  const sorted = [...(findings || [])].sort((a, b) => {
    const sevDiff = (SEVERITY_ORDER[a.severity] ?? 9) - (SEVERITY_ORDER[b.severity] ?? 9);
    if (sevDiff !== 0) return sevDiff;
    return String(a.checkId).localeCompare(String(b.checkId));
  });

  const counts = {
    blocker: sorted.filter((f) => f.severity === 'blocker').length,
    warning: sorted.filter((f) => f.severity === 'warning').length,
    info: sorted.filter((f) => f.severity === 'info').length
  };

  let verdict = 'READY';
  if (counts.blocker > 0) verdict = 'BLOCKED';
  else if (counts.warning > 0) verdict = 'AT_RISK';

  return {
    projectKey,
    versionName: version.name,
    versionId: version.id,
    generatedAt: new Date().toISOString(),
    verdict,
    counts,
    findings: sorted,
    checksRun,
    checksSkipped,
    issueTotal: (issues || []).length
  };
}

function versionNotFound(projectKey, versionName) {
  return {
    error: 'VERSION_NOT_FOUND',
    message: `Version ${versionName} not found in project ${projectKey}`
  };
}

async function generateReadinessReport(projectKey, versionName, deps = {}) {
  const version = await (deps.getVersion || getVersion)(projectKey, versionName);
  if (!version) return versionNotFound(projectKey, versionName);

  const issues = await (deps.getVersionIssues || getVersionIssues)(projectKey, versionName);
  const findings = [
    ...checkOpenWork(issues),
    ...checkUnowned(issues),
    ...checkBlocked(issues)
  ];
  const checksRun = ['C1', 'C2', 'C3'];
  const checksSkipped = [];

  const { specUrl, decisionsUrl, specPageId, decisionsPageId } = extractPageUrls(version.description);
  const fetchPage = deps.getPage || getPage;

  if (!specUrl || !specPageId) {
    checksSkipped.push({ checkId: 'C4', reason: 'No Spec URL in version description' });
    checksSkipped.push({ checkId: 'C5', reason: 'No Spec URL in version description' });
  } else {
    try {
      const specPage = await fetchPage(specPageId);
      const spec = parseSpec(specPage);
      findings.push(...checkSpecDrift(issues, spec, specPage));
      checksRun.push('C4');
    } catch (err) {
      const reason = err?.status ? `Confluence page unreadable (HTTP ${err.status})` : (err?.message || 'Confluence page unreadable');
      checksSkipped.push({ checkId: 'C4', reason });
    }

    if (!decisionsUrl || !decisionsPageId) {
      checksSkipped.push({ checkId: 'C5', reason: 'No Decisions URL in version description' });
    } else {
      try {
        const decisionsPage = await fetchPage(decisionsPageId);
        const decisions = parseDecisions(decisionsPage);
        findings.push(...checkDecisions(issues, decisions, decisionsPage.title || 'Decision Log'));
        checksRun.push('C5');
      } catch (err) {
        const reason = err?.status ? `Confluence page unreadable (HTTP ${err.status})` : (err?.message || 'Confluence page unreadable');
        checksSkipped.push({ checkId: 'C5', reason });
      }
    }
  }

  try {
    const graphMod = deps.checkUnlinkedWork ? { checkUnlinkedWork: deps.checkUnlinkedWork } : require('./graph');
    const c6 = await graphMod.checkUnlinkedWork(issues);
    if (c6?.skippedReason) {
      checksSkipped.push({ checkId: 'C6', reason: c6.skippedReason });
    } else {
      findings.push(...(c6?.findings || []));
      checksRun.push('C6');
    }
  } catch (err) {
    checksSkipped.push({ checkId: 'C6', reason: err?.message || 'Teamwork Graph check unavailable' });
  }

  return buildReport({ projectKey, version, issues, findings, checksRun, checksSkipped });
}

async function fetchSpecContext(projectKey, versionName, deps = {}) {
  const version = await (deps.getVersion || getVersion)(projectKey, versionName);
  if (!version) return versionNotFound(projectKey, versionName);

  const issues = await (deps.getVersionIssues || getVersionIssues)(projectKey, versionName);
  const { specPageId } = extractPageUrls(version.description);
  let specPage = { id: '', title: '', url: '' };
  let parsed = { requirements: [], outOfScope: [] };

  if (specPageId) {
    try {
      const page = await (deps.getPage || getPage)(specPageId);
      specPage = { id: page.id, title: page.title, url: page.url };
      parsed = parseSpec(page);
    } catch {
      // Return empty spec context if Confluence page is unreadable
    }
  }

  return {
    versionName: version.name,
    specPage,
    requirements: parsed.requirements,
    outOfScope: parsed.outOfScope,
    issues: issues.map((i) => ({
      key: i.key,
      summary: i.summary,
      status: i.status,
      assignee: i.assignee,
      labels: i.labels,
      url: i.url,
      description: i.description
    }))
  };
}

async function fetchDecisions(projectKey, versionName, deps = {}) {
  const version = await (deps.getVersion || getVersion)(projectKey, versionName);
  if (!version) return versionNotFound(projectKey, versionName);

  const { decisionsPageId } = extractPageUrls(version.description);
  if (!decisionsPageId) return [];

  try {
    const page = await (deps.getPage || getPage)(decisionsPageId);
    return parseDecisions(page);
  } catch {
    return [];
  }
}

module.exports = {
  buildReport,
  fetchDecisions,
  fetchSpecContext,
  generateReadinessReport,
  versionNotFound
};
