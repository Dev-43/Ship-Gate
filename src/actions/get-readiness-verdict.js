const { generateReadinessReport } = require('../lib/verdict');

exports.handler = async (payload = {}) => {
  const projectKey = String(payload.projectKey || '').trim();
  const versionName = String(payload.versionName || '').trim();
  if (!projectKey || !versionName) {
    return { error: 'INVALID_INPUT', message: 'projectKey and versionName are required' };
  }
  return generateReadinessReport(projectKey, versionName);
};
