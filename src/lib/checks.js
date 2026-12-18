const { getIssueUrl } = require('./jira');

function truncate(str, max) {
  const s = String(str || '').trim();
  return s.length <= max ? s : `${s.slice(0, max - 1)}…`;
}

function issueEvidence(issue) {
  return {
    type: 'jira-issue',
    ref: issue.key,
    label: issue.summary || issue.key,
    url: issue.url || getIssueUrl(issue.key),
    quote: null
  };
}

function pageEvidence(page, quote) {
  return {
    type: 'confluence-page',
    ref: String(page.id || page.pageId || ''),
    label: page.title || 'Confluence page',
    url: String(page.url || page.pageUrl || ''),
    quote: quote ? truncate(quote, 160) : null
  };
}

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesKeyword(issue, keyword) {
  const kw = String(keyword || '').trim();
  if (!kw) return false;
  const re = new RegExp(`(?:^|[^a-z0-9])${escapeRegex(kw)}(?:$|[^a-z0-9])`, 'i');
  if (re.test(issue.summary || '')) return true;
  return (issue.labels || []).some((label) => re.test(String(label)));
}

function checkOpenWork(issues) {
  return (issues || [])
    .filter((i) => i.statusCategory !== 'done')
    .map((issue) => ({
      id: `C1:${issue.key}`,
      checkId: 'C1',
      severity: 'blocker',
      title: truncate(`${issue.key} is still open (${issue.status})`, 100),
      detail: `${issue.key} is currently in "${issue.status}" and is not done yet.`,
      evidence: [issueEvidence(issue)],
      source: 'deterministic'
    }));
}

function checkUnowned(issues) {
  return (issues || [])
    .filter((i) => i.statusCategory !== 'done' && !i.assignee)
    .map((issue) => ({
      id: `C2:${issue.key}`,
      checkId: 'C2',
      severity: 'warning',
      title: truncate(`${issue.key} has no assignee`, 100),
      detail: `${issue.key} is still open and has no owner assigned.`,
      evidence: [issueEvidence(issue)],
      source: 'deterministic'
    }));
}

function checkBlocked(issues) {
  const findings = [];
  for (const issue of issues || []) {
    for (const link of issue.issuelinks || []) {
      const inward = link.inwardIssue;
      if (!inward) continue;
      const isBlockedBy = String(link.type?.inward || '').toLowerCase() === 'is blocked by';
      const blockerDone = inward.fields?.status?.statusCategory?.key === 'done';
      if (!isBlockedBy || blockerDone) continue;

      const blockerSummary = inward.fields?.summary || inward.key;
      const blockerStatus = inward.fields?.status?.name || 'Open';
      findings.push({
        id: `C3:${issue.key}:${inward.key}`,
        checkId: 'C3',
        severity: 'blocker',
        title: truncate(`${issue.key} is blocked by ${inward.key}`, 100),
        detail: `${issue.key} is blocked by ${inward.key}, which is still "${blockerStatus}".`,
        evidence: [
          issueEvidence(issue),
          {
            type: 'jira-issue',
            ref: inward.key,
            label: blockerSummary,
            url: getIssueUrl(inward.key, inward.self),
            quote: null
          }
        ],
        source: 'deterministic'
      });
    }
  }
  return findings;
}

function coversRequirement(issue, reqId) {
  const prefixRe = new RegExp(`^\\[${escapeRegex(reqId)}\\]`, 'i');
  if (prefixRe.test((issue.summary || '').trim())) return true;
  const labelTarget = `req-${reqId}`.toLowerCase();
  return (issue.labels || []).some((l) => String(l).toLowerCase() === labelTarget);
}

function checkSpecDrift(issues, spec, specPage) {
  const findings = [];
  const allIssues = issues || [];

  for (const item of spec?.outOfScope || []) {
    for (const issue of allIssues) {
      const matched = (item.keywords || []).some((kw) => matchesKeyword(issue, kw));
      if (!matched) continue;
      findings.push({
        id: `C4:${issue.key}`,
        checkId: 'C4',
        severity: 'blocker',
        title: truncate(`${issue.key} builds something the spec dropped`, 100),
        detail: `${issue.key} matches an out-of-scope item in "${specPage?.title || 'Release Spec'}".`,
        evidence: [issueEvidence(issue), pageEvidence(specPage, item.text)],
        source: 'deterministic'
      });
    }
  }

  for (const req of spec?.requirements || []) {
    const covered = allIssues.some((issue) => coversRequirement(issue, req.id));
    if (covered) continue;
    findings.push({
      id: `C4:${req.id}`,
      checkId: 'C4',
      severity: 'warning',
      title: truncate(`Requirement ${req.id} has no issue`, 100),
      detail: `Spec requirement ${req.id} is not covered by any issue in this release.`,
      evidence: [pageEvidence(specPage, req.text)],
      source: 'deterministic'
    });
  }

  return findings;
}

function checkDecisions(issues, decisions, decisionsPageTitle = 'Decision Log') {
  const findings = [];
  const active = (decisions || []).filter((d) => d.status === 'Active');

  for (const decision of active) {
    for (const issue of issues || []) {
      const matched = (decision.keywords || []).some((kw) => matchesKeyword(issue, kw));
      if (!matched) continue;
      findings.push({
        id: `C5:${issue.key}:${decision.id}`,
        checkId: 'C5',
        severity: 'blocker',
        title: truncate(`${issue.key} conflicts with decision ${decision.id}`, 100),
        detail: `${issue.key} conflicts with active decision ${decision.id}: "${truncate(decision.decision, 80)}".`,
        evidence: [
          issueEvidence(issue),
          pageEvidence({ id: decision.pageId, title: decisionsPageTitle, url: decision.pageUrl }, decision.decision)
        ],
        source: 'deterministic'
      });
    }
  }

  return findings;
}

module.exports = {
  checkBlocked,
  checkDecisions,
  checkOpenWork,
  checkSpecDrift,
  checkUnowned,
  matchesKeyword
};
