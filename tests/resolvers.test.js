const test = require('node:test');
const assert = require('node:assert/strict');
const resolver = require('../src/resolvers/index');

test('resolver exports Forge handler definitions', () => {
  assert.equal(typeof resolver.handler, 'function');
});
