const test = require('node:test');
const assert = require('node:assert/strict');
const {
  checkBlocked,
  checkDecisions,
  checkOpenWork,
  checkSpecDrift,
  checkUnowned,
  matchesKeyword
} = require('../src/lib/checks');

const specPage = { id: '10', title: 'v2.1 Release Spec', url: 'https://demo.atlassian.net/wiki/spaces/S/pages/10' };
const spec = {
  requirements: [
    { id: 'R1', text: 'R1 Dashboard export (CSV)' },
    { id: 'R2', text: 'R2 Role-based access' },
    { id: 'R3', text: 'R3 Email notifications' },
    { id: 'R4', text: 'R4 Audit log' },
    { id: 'R5', text: 'R5 Search filters' }
  ],
  outOfScope: [
    { text: 'Single sign-on login — keywords: sso, single sign-on', keywords: ['sso', 'single sign-on'] },
    { text: 'PDF export — keywords: pdf', keywords: ['pdf'] }
  ]
};

const decisions = [
  { id: 'D1', decision: 'Drop SSO from v2.1, revisit in v2.2', status: 'Active', keywords: ['sso'], pageId: '20', pageUrl: 'https://demo.atlassian.net/wiki/spaces/S/pages/20' },
  { id: 'D2', decision: 'Export CSV only, no PDF', status: 'Active', keywords: ['pdf'], pageId: '20', pageUrl: 'https://demo.atlassian.net/wiki/spaces/S/pages/20' },
  { id: 'D4', decision: 'Use weekly digests for email', status: 'Superseded', keywords: ['email', 'digest'], pageId: '20', pageUrl: 'https://demo.atlassian.net/wiki/spaces/S/pages/20' }
];

const seedIssues = [
  { key: 'SHIP-101', summary: '[R1] Dashboard CSV export', status: 'Done', statusCategory: 'done', assignee: 'Devesh', labels: [], issuelinks: [], url: 'https://demo.atlassian.net/browse/SHIP-101' },
  { key: 'SHIP-102', summary: '[R2] Role-based access', status: 'In Progress', statusCategory: 'indeterminate', assignee: 'Devesh', labels: [], issuelinks: [], url: 'https://demo.atlassian.net/browse/SHIP-102' },
  { key: 'SHIP-103', summary: '[R3] Email notifications', status: 'Done', statusCategory: 'done', assignee: 'Devesh', labels: [], issuelinks: [], url: 'https://demo.atlassian.net/browse/SHIP-103' },
  { key: 'SHIP-104', summary: 'Add SSO login', status: 'In Progress', statusCategory: 'indeterminate', assignee: 'Devesh', labels: [], issuelinks: [], url: 'https://demo.atlassian.net/browse/SHIP-104' },
  { key: 'SHIP-105', summary: 'Export report as PDF', status: 'To Do', statusCategory: 'new', assignee: 'Devesh', labels: [], issuelinks: [], url: 'https://demo.atlassian.net/browse/SHIP-105' },
  { key: 'SHIP-106', summary: '[R5] Search filters', status: 'To Do', statusCategory: 'new', assignee: null, labels: [], issuelinks: [], url: 'https://demo.atlassian.net/browse/SHIP-106' },
  {
    key: 'SHIP-107',
    summary: 'Polish settings page',
    status: 'To Do',
    statusCategory: 'new',
    assignee: 'Devesh',
    labels: [],
    url: 'https://demo.atlassian.net/browse/SHIP-107',
    issuelinks: [{
      type: { inward: 'is blocked by' },
      inwardIssue: {
        key: 'SHIP-102',
        self: 'https://demo.atlassian.net/rest/api/3/issue/2',
        fields: { summary: '[R2] Role-based access', status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } } }
      }
    }]
  },
  { key: 'SHIP-108', summary: 'Fix typo in footer', status: 'Done', statusCategory: 'done', assignee: 'Devesh', labels: [], issuelinks: [], url: 'https://demo.atlassian.net/browse/SHIP-108' }
];

test('matchesKeyword uses whole-word case-insensitive matching', () => {
  assert.equal(matchesKeyword({ summary: 'Add SSO login', labels: [] }, 'sso'), true);
  assert.equal(matchesKeyword({ summary: 'Passport check', labels: [] }, 'sso'), false);
  assert.equal(matchesKeyword({ summary: 'Export', labels: ['pdf'] }, 'pdf'), true);
});

test('C1-C5 produce exact expected SEED.md BLOCKED findings', () => {
  const c1 = checkOpenWork(seedIssues);
  assert.deepEqual(c1.map((f) => f.id), ['C1:SHIP-102', 'C1:SHIP-104', 'C1:SHIP-105', 'C1:SHIP-106', 'C1:SHIP-107']);

  const c2 = checkUnowned(seedIssues);
  assert.deepEqual(c2.map((f) => f.id), ['C2:SHIP-106']);

  const c3 = checkBlocked(seedIssues);
  assert.deepEqual(c3.map((f) => f.id), ['C3:SHIP-107:SHIP-102']);
  assert.equal(c3[0].evidence.length, 2);

  const c4 = checkSpecDrift(seedIssues, spec, specPage);
  assert.deepEqual(c4.map((f) => [f.id, f.severity]), [
    ['C4:SHIP-104', 'blocker'],
    ['C4:SHIP-105', 'blocker'],
    ['C4:R4', 'warning']
  ]);

  const c5 = checkDecisions(seedIssues, decisions);
  assert.deepEqual(c5.map((f) => [f.id, f.severity]), [
    ['C5:SHIP-104:D1', 'blocker'],
    ['C5:SHIP-105:D2', 'blocker']
  ]);
});

test('C1-C5 return zero blockers and zero warnings after SEED.md fix steps', () => {
  const fixedIssues = [
    seedIssues[0],
    { ...seedIssues[1], status: 'Done', statusCategory: 'done' },
    seedIssues[2],
    { ...seedIssues[5], status: 'Done', statusCategory: 'done', assignee: 'Devesh' },
    {
      ...seedIssues[6],
      status: 'Done',
      statusCategory: 'done',
      issuelinks: [{
        type: { inward: 'is blocked by' },
        inwardIssue: { key: 'SHIP-102', fields: { summary: '[R2] Role-based access', status: { name: 'Done', statusCategory: { key: 'done' } } } }
      }]
    },
    seedIssues[7],
    { key: 'SHIP-109', summary: '[R4] Audit log', status: 'Done', statusCategory: 'done', assignee: 'Devesh', labels: [], issuelinks: [], url: 'https://demo.atlassian.net/browse/SHIP-109' }
  ];

  assert.equal(checkOpenWork(fixedIssues).length, 0);
  assert.equal(checkUnowned(fixedIssues).length, 0);
  assert.equal(checkBlocked(fixedIssues).length, 0);
  assert.equal(checkSpecDrift(fixedIssues, spec, specPage).length, 0);
  assert.equal(checkDecisions(fixedIssues, decisions).length, 0);
});
