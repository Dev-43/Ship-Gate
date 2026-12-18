const test = require('node:test');
const assert = require('node:assert/strict');
const { checkUnlinkedWork } = require('../src/lib/graph');

test('checkUnlinkedWork returns info findings for unlinked issues only', async () => {
  const issues = [
    { id: '1', key: 'SHIP-101', summary: 'Linked', url: 'https://demo.atlassian.net/browse/SHIP-101' },
    { id: '2', key: 'SHIP-102', summary: 'Unlinked', url: 'https://demo.atlassian.net/browse/SHIP-102' }
  ];
  const mockGraph = async () => ({
    ok: true,
    json: async () => ({ results: [{ linkedIssueId: '1' }] })
  });

  const res = await checkUnlinkedWork(issues, mockGraph);
  assert.equal(res.skippedReason, null);
  assert.equal(res.findings.length, 1);
  assert.equal(res.findings[0].id, 'C6:SHIP-102');
  assert.equal(res.findings[0].severity, 'info');
});

test('checkUnlinkedWork never throws on error and sets skippedReason', async () => {
  const res = await checkUnlinkedWork([{ id: '1', key: 'SHIP-101' }], async () => ({ ok: false, status: 403 }));
  assert.deepEqual(res, { findings: [], skippedReason: 'Teamwork Graph unavailable (HTTP 403)' });
});
