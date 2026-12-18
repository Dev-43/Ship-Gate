const test = require('node:test');
const assert = require('node:assert/strict');
const { extractPageUrls, getPage, parseDecisions, parseSpec, storageToStructuredText } = require('../src/lib/confluence');

test('extractPageUrls parses Spec and Decisions URLs and page IDs', () => {
  const desc = [
    'Spec: https://demo.atlassian.net/wiki/spaces/SHIPDOCS/pages/12345/v2.1+Release+Spec',
    'Decisions: https://demo.atlassian.net/wiki/spaces/SHIPDOCS/pages/67890/Decision+Log'
  ].join('\n');

  assert.deepEqual(extractPageUrls(desc), {
    specUrl: 'https://demo.atlassian.net/wiki/spaces/SHIPDOCS/pages/12345/v2.1+Release+Spec',
    decisionsUrl: 'https://demo.atlassian.net/wiki/spaces/SHIPDOCS/pages/67890/Decision+Log',
    specPageId: '12345',
    decisionsPageId: '67890'
  });
});

test('parseSpec extracts In scope requirements and Out of scope keywords', () => {
  const html = `
    <h2>In scope</h2>
    <ul>
      <li>R1 Dashboard export (CSV)</li>
      <li>R2 — Role-based access</li>
      <li>R4 Audit log</li>
    </ul>
    <h2>Out of scope</h2>
    <ul>
      <li>Single sign-on login — keywords: sso, single sign-on</li>
      <li>PDF export — keywords: pdf</li>
    </ul>
  `;
  const page = { id: '12345', title: 'v2.1 Release Spec', url: 'https://demo.atlassian.net/wiki/spaces/S/pages/12345', bodyText: storageToStructuredText(html) };
  const parsed = parseSpec(page);

  assert.equal(parsed.requirements.length, 3);
  assert.deepEqual(parsed.requirements[0], { id: 'R1', text: 'R1 Dashboard export (CSV)' });
  assert.equal(parsed.outOfScope.length, 2);
  assert.deepEqual(parsed.outOfScope[0].keywords, ['sso', 'single sign-on']);
  assert.deepEqual(parsed.outOfScope[1].keywords, ['pdf']);
});

test('parseDecisions extracts Active and Superseded rows from table', () => {
  const html = `
    <table>
      <tr><th>ID</th><th>Decision</th><th>Status</th><th>Keywords</th></tr>
      <tr><td>D1</td><td>Drop SSO from v2.1, revisit in v2.2</td><td>Active</td><td>sso</td></tr>
      <tr><td>D4</td><td>Use weekly digests for email</td><td>Superseded</td><td>digest</td></tr>
    </table>
  `;
  const page = { id: '67890', title: 'Decision Log', url: 'https://demo.atlassian.net/wiki/spaces/S/pages/67890', bodyText: storageToStructuredText(html) };
  const decisions = parseDecisions(page);

  assert.deepEqual(decisions, [
    { id: 'D1', decision: 'Drop SSO from v2.1, revisit in v2.2', status: 'Active', keywords: ['sso'], pageId: '67890', pageUrl: 'https://demo.atlassian.net/wiki/spaces/S/pages/67890' },
    { id: 'D4', decision: 'Use weekly digests for email', status: 'Superseded', keywords: ['digest'], pageId: '67890', pageUrl: 'https://demo.atlassian.net/wiki/spaces/S/pages/67890' }
  ]);
});

test('getPage throws with HTTP status when Confluence returns error', async () => {
  const mockConfluence = async () => ({ ok: false, status: 403 });
  await assert.rejects(() => getPage('12345', mockConfluence), (err) => err.status === 403);
});
