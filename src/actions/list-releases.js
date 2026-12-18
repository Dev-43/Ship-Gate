const { listUnreleasedVersions } = require('../lib/jira');

exports.handler = async (payload = {}) => {
  const projectKey = String(payload.projectKey || '').trim();
  if (!projectKey) {
    return { error: 'INVALID_INPUT', message: 'projectKey is required' };
  }
  return listUnreleasedVersions(projectKey);
};
