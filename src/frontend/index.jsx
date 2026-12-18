import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Box,
  Button,
  DynamicTable,
  Heading,
  Inline,
  Link,
  Lozenge,
  SectionMessage,
  Select,
  Spinner,
  Stack,
  Text,
  useProductContext
} from '@forge/react';
import { invoke, rovo } from '@forge/bridge';

const SEVERITY_APPEARANCE = {
  blocker: 'removed',
  warning: 'moved',
  info: 'inprogress'
};

const VERDICT_APPEARANCE = {
  READY: 'confirmation',
  AT_RISK: 'warning',
  BLOCKED: 'error'
};

const TABLE_HEAD = {
  cells: [
    { key: 'severity', content: 'Severity', width: 12 },
    { key: 'finding', content: 'Finding', width: 58 },
    { key: 'evidence', content: 'Evidence', width: 30 }
  ]
};

const App = () => {
  const context = useProductContext();
  const projectKey = context?.extension?.project?.key || '';

  const [releases, setReleases] = useState([]);
  const [selectedVersion, setSelectedVersion] = useState('');
  const [loadingReleases, setLoadingReleases] = useState(true);
  const [checking, setChecking] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);
  const [rovoEnabled, setRovoEnabled] = useState(false);

  useEffect(() => {
    rovo.isEnabled().then((enabled) => setRovoEnabled(Boolean(enabled))).catch(() => setRovoEnabled(false));
  }, []);

  const loadReleases = async () => {
    if (!projectKey) return;
    setLoadingReleases(true);
    setError(null);
    try {
      const data = await invoke('getReleases', { projectKey });
      if (data?.error) {
        setError(data.message || 'Failed to load releases.');
        setReleases([]);
      } else {
        const list = Array.isArray(data) ? data : [];
        setReleases(list);
        if (list.length > 0) {
          setSelectedVersion((prev) => prev || list[0].versionName);
        }
      }
    } catch (err) {
      setError(err?.message || 'Failed to load releases.');
    } finally {
      setLoadingReleases(false);
    }
  };

  useEffect(() => {
    loadReleases();
  }, [projectKey]);

  const handleCheck = async () => {
    if (!projectKey || !selectedVersion) return;
    setChecking(true);
    setError(null);
    try {
      const res = await invoke('getReport', { projectKey, versionName: selectedVersion });
      if (res?.error) {
        setError(res.message || 'Failed to check release.');
        setReport(null);
      } else {
        setReport(res);
      }
    } catch (err) {
      setError(err?.message || 'Failed to check release.');
      setReport(null);
    } finally {
      setChecking(false);
    }
  };

  const handleAskAgent = () => {
    if (!selectedVersion) return;
    rovo.open({
      type: 'forge',
      agentKey: 'ship-gate-agent',
      agentName: 'Ship Gate',
      prompt: `Can we ship ${selectedVersion}?`
    });
  };

  const versionOptions = releases.map((r) => ({
    label: `${r.versionName} (${r.issueDone}/${r.issueTotal} done)`,
    value: r.versionName
  }));

  const rows = (report?.findings || []).map((f) => ({
    key: f.id,
    cells: [
      {
        key: 'severity',
        content: (
          <Lozenge appearance={SEVERITY_APPEARANCE[f.severity] || 'default'}>
            {String(f.severity || '').toUpperCase()}
          </Lozenge>
        )
      },
      {
        key: 'finding',
        content: (
          <Stack space="space.025">
            <Text weight="semibold">{f.title}</Text>
            <Text>{f.detail}</Text>
          </Stack>
        )
      },
      {
        key: 'evidence',
        content: (
          <Inline space="space.100" shouldWrap>
            {(f.evidence || []).map((ev, idx) => (
              <Link key={`${f.id}-ev-${idx}`} href={ev.url} openNewTab>
                {ev.type === 'jira-issue' ? ev.ref : ev.label}
              </Link>
            ))}
          </Inline>
        )
      }
    ]
  }));

  return (
    <Box padding="space.200">
      <Stack space="space.200">
        <Stack space="space.050">
          <Heading as="h1">Ship Gate</Heading>
          <Text>Check whether a release is safe to ship.</Text>
        </Stack>

        {loadingReleases ? (
          <Inline space="space.100" alignBlock="center">
            <Spinner size="medium" />
            <Text>Loading releases...</Text>
          </Inline>
        ) : releases.length === 0 && !error ? (
          <SectionMessage appearance="information">
            <Text>No unreleased versions in this project.</Text>
          </SectionMessage>
        ) : (
          <Inline space="space.150" alignBlock="center">
            <Box xcss={{ minWidth: '280px' }}>
              <Select
                inputId="release-select"
                options={versionOptions}
                value={versionOptions.find((o) => o.value === selectedVersion)}
                onChange={(opt) => setSelectedVersion(opt?.value || '')}
                isDisabled={checking}
              />
            </Box>
            <Button appearance="primary" onClick={handleCheck} isDisabled={checking || !selectedVersion}>
              Check release
            </Button>
            {checking && <Spinner size="small" />}
          </Inline>
        )}

        {error && (
          <SectionMessage
            appearance="error"
            actions={[
              <Button key="retry" appearance="link" onClick={report === null && releases.length === 0 ? loadReleases : handleCheck}>
                Retry
              </Button>
            ]}
          >
            <Text>{error}</Text>
          </SectionMessage>
        )}

        {report && (
          <Stack space="space.150">
            <SectionMessage
              title={`${report.verdict} — ${report.versionName}`}
              appearance={VERDICT_APPEARANCE[report.verdict] || 'information'}
            >
              <Text>
                {`${report.counts.blocker} blockers · ${report.counts.warning} warnings · ${report.counts.info} info · Generated ${report.generatedAt}`}
              </Text>
            </SectionMessage>

            {report.checksSkipped?.length > 0 && (
              <SectionMessage appearance="information">
                <Text>
                  {`Skipped checks: ${report.checksSkipped.map((s) => `${s.checkId} (${s.reason})`).join('; ')}`}
                </Text>
              </SectionMessage>
            )}

            {rows.length === 0 ? (
              <Text>No findings.</Text>
            ) : (
              <DynamicTable head={TABLE_HEAD} rows={rows} />
            )}

            {rovoEnabled && (
              <Box>
                <Button appearance="subtle" onClick={handleAskAgent}>
                  Ask the Ship Gate agent
                </Button>
              </Box>
            )}
          </Stack>
        )}
      </Stack>
    </Box>
  );
};

ForgeReconciler.render(<App />);
