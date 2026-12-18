const test = require('node:test');
const assert = require('node:assert/strict');
const { buildReport, generateReadinessReport } = require('../src/lib/verdict');

test('buildReport applies verdict rules and sorts findings by severity then checkId', () => {
  const base = { projectKey: 'SHIP', version: { id: '1', name: 'v2.1' }, issues: [{}], checksRun: ['C1'], checksSkipped: [] };

  const ready = buildReport({
    ...base,
    findings: [{ id: 'C6:SHIP-1', checkId: 'C6', severity: 'info', title: 'Unlinked', detail: 'x', evidence: [{}], source: 'deterministic' }]
  });
  assert.equal(ready.verdict, 'READY');
  assert.deepEqual(ready.counts, { blocker: 0, warning: 0, info: 1 });

  const atRisk = buildReport({
    ...base,
    findings: [
      { id: 'C6:SHIP-1', checkId: 'C6', severity: 'info', title: 'Info', detail: 'x', evidence: [{}], source: 'deterministic' },
      { id: 'C2:SHIP-2', checkId: 'C2', severity: 'warning', title: 'Warn', detail: 'x', evidence: [{}], source: 'deterministic' }
    ]
  });
  assert.equal(atRisk.verdict, 'AT_RISK');

  const blocked = buildReport({
    ...base,
    findings: [
      { id: 'C2:SHIP-2', checkId: 'C2', severity: 'warning', title: 'Warn', detail: 'x', evidence: [{}], source: 'deterministic' },
      { id: 'C1:SHIP-3', checkId: 'C1', severity: 'blocker', title: 'Block', detail: 'x', evidence: [{}], source: 'deterministic' }
    ]
  });
  assert.equal(blocked.verdict, 'BLOCKED');
  assert.equal(blocked.findings[0].severity, 'blocker');
});

test('generateReadinessReport returns VERSION_NOT_FOUND when version missing', async () => {
  const res = await generateReadinessReport('SHIP', 'v9.9', {
    getVersion: async () => null
  });
  assert.deepEqual(res, {
    error: 'VERSION_NOT_FOUND',
    message: 'Version v9.9 not found in project SHIP'
  });
});

test('generateReadinessReport skips C4 and C5 when Spec URL is missing and isolates C6 failure', async () => {
  const res = await generateReadinessReport('SHIP', 'v2.1', {
    getVersion: async () => ({ id: '1', name: 'v2.1', description: 'No links here' }),
    getVersionIssues: async () => [
      { key: 'SHIP-1', summary: 'Done task', status: 'Done', statusCategory: 'done', assignee: 'Devesh', labels: [], issuelinks: [], url: 'https://demo.atlassian.net/browse/SHIP-1' }
    ],
    checkUnlinkedWork: async () => { throw new Error('TWG timeout'); }
  });

  assert.equal(res.verdict, 'READY');
  assert.deepEqual(res.checksRun, ['C1', 'C2', 'C3']);
  assert.deepEqual(res.checksSkipped, [
    { checkId: 'C4', reason: 'No Spec URL in version description' },
    { checkId: 'C5', reason: 'No Spec URL in version description' },
    { checkId: 'C6', reason: 'TWG timeout' }
  ]);
});
