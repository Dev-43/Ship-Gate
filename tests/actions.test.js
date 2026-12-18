const test = require('node:test');
const assert = require('node:assert/strict');
const listReleases = require('../src/actions/list-releases');
const getVerdict = require('../src/actions/get-readiness-verdict');
const getSpec = require('../src/actions/get-spec-context');
const getDecisions = require('../src/actions/get-decisions');

test('actions validate required string inputs without throwing', async () => {
  assert.equal((await listReleases.handler({})).error, 'INVALID_INPUT');
  assert.equal((await getVerdict.handler({ projectKey: 'SHIP' })).error, 'INVALID_INPUT');
  assert.equal((await getSpec.handler({ versionName: 'v2.1' })).error, 'INVALID_INPUT');
  assert.equal((await getDecisions.handler({})).error, 'INVALID_INPUT');
});
