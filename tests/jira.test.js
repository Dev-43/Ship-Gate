const test = require('node:test');
const assert = require('node:assert/strict');
const { adfToPlainText, getIssueUrl, getVersion, getVersionIssues, listUnreleasedVersions } = require('../src/lib/jira');

test('adfToPlainText extracts text and respects line breaks', () => {
  const adf = {
    type: 'doc',
    content: [
      { type: 'paragraph', content: [{ type: 'text', text: 'First line' }] },
      { type: 'paragraph', content: [{ type: 'text', text: 'Second ' }, { type: 'text', text: 'line' }] }
    ]
  };
  assert.equal(adfToPlainText(adf), 'First line\nSecond line');
});

test('getVersion returns matching version or null', async () => {
  const mockJira = async () => ({
    ok: true,
    json: async () => [
      { id: '100', name: 'v2.0', released: true, self: 'https://demo.atlassian.net/rest/api/3/version/100' },
      { id: '101', name: 'v2.1', description: 'Spec: https://demo.atlassian.net/wiki/spaces/S/pages/1', released: false, releaseDate: '2026-12-22', self: 'https://demo.atlassian.net/rest/api/3/version/101' }
    ]
  });

  const found = await getVersion('SHIP', 'v2.1', mockJira);
  assert.deepEqual(found, {
    id: '101',
    name: 'v2.1',
    description: 'Spec: https://demo.atlassian.net/wiki/spaces/S/pages/1',
    released: false,
    releaseDate: '2026-12-22'
  });

  const missing = await getVersion('SHIP', 'v9.9', mockJira);
  assert.equal(missing, null);
});

test('getVersionIssues paginates with nextPageToken and builds issue URLs', async () => {
  let call = 0;
  const mockJira = async () => {
    call += 1;
    if (call === 1) {
      return {
        ok: true,
        json: async () => ({
          issues: [{
            id: '1',
            key: 'SHIP-101',
            self: 'https://demo.atlassian.net/rest/api/3/issue/1',
            fields: {
              summary: '[R1] Dashboard CSV export',
              status: { name: 'Done', statusCategory: { key: 'done' } },
              assignee: { displayName: 'Devesh' },
              labels: ['csv'],
              description: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Export CSV' }] }] },
              issuelinks: []
            }
          }],
          nextPageToken: 'page2'
        })
      };
    }
    return {
      ok: true,
      json: async () => ({
        issues: [{
          id: '2',
          key: 'SHIP-102',
          self: 'https://demo.atlassian.net/rest/api/3/issue/2',
          fields: {
            summary: '[R2] Role-based access',
            status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } },
            assignee: null,
            labels: [],
            description: null,
            issuelinks: []
          }
        }]
      })
    };
  };

  const issues = await getVersionIssues('SHIP', 'v2.1', mockJira);
  assert.equal(issues.length, 2);
  assert.equal(issues[0].url, 'https://demo.atlassian.net/jira/software/projects/SHIP/issues/SHIP-101');
  assert.equal(issues[0].description, 'Export CSV');
  assert.equal(issues[1].assignee, null);
  assert.equal(getIssueUrl('SHIP-999'), 'https://demo.atlassian.net/jira/software/projects/SHIP/issues/SHIP-999');
});

test('getIssueUrl ignores api.atlassian.com gateway URLs', () => {
  const url = getIssueUrl('SHIP-4', 'https://api.atlassian.com/ex/jira/abc/rest/api/3/issue/10004');
  assert.ok(!url.includes('api.atlassian.com'), `unexpected gateway url: ${url}`);
});

test('listUnreleasedVersions returns only unreleased versions with done counts', async () => {
  const mockJira = async (path) => {
    const routeStr = path?.value_ || String(path);
    if (routeStr.includes('/versions')) {
      return {
        ok: true,
        json: async () => [
          { id: '1', name: 'v2.0', released: true, self: 'https://demo.atlassian.net/rest/api/3/version/1' },
          { id: '2', name: 'v2.1', released: false, releaseDate: null, self: 'https://demo.atlassian.net/rest/api/3/version/2' }
        ]
      };
    }
    return {
      ok: true,
      json: async () => ({
        issues: [
          { id: '1', key: 'SHIP-1', self: 'https://demo.atlassian.net/rest/api/3/issue/1', fields: { status: { name: 'Done', statusCategory: { key: 'done' } } } },
          { id: '2', key: 'SHIP-2', self: 'https://demo.atlassian.net/rest/api/3/issue/2', fields: { status: { name: 'To Do', statusCategory: { key: 'new' } } } }
        ]
      })
    };
  };

  const releases = await listUnreleasedVersions('SHIP', mockJira);
  assert.deepEqual(releases, [
    { versionId: '2', versionName: 'v2.1', released: false, releaseDate: null, issueTotal: 2, issueDone: 1 }
  ]);
});
