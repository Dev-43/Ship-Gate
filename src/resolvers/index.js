const ResolverModule = require('@forge/resolver');
const Resolver = ResolverModule.default || ResolverModule;
const { listUnreleasedVersions } = require('../lib/jira');
const { generateReadinessReport } = require('../lib/verdict');

const resolver = new Resolver();

resolver.define('getReleases', async ({ payload = {} }) => {
  const projectKey = String(payload.projectKey || '').trim();
  if (!projectKey) {
    return { error: 'INVALID_INPUT', message: 'projectKey is required' };
  }
  return listUnreleasedVersions(projectKey);
});

resolver.define('getReport', async ({ payload = {} }) => {
  const projectKey = String(payload.projectKey || '').trim();
  const versionName = String(payload.versionName || '').trim();
  if (!projectKey || !versionName) {
    return { error: 'INVALID_INPUT', message: 'projectKey and versionName are required' };
  }
  return generateReadinessReport(projectKey, versionName);
});

exports.handler = resolver.getDefinitions();
