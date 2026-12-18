const api = require('@forge/api');

function defaultRequestConfluence(path, options) {
  return api.asUser().requestConfluence(path, options);
}

function decodeEntities(str) {
  return str
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–');
}

function stripTags(html) {
  return decodeEntities(String(html || '').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function storageToStructuredText(html) {
  if (!html) return '';
  let text = String(html);

  // Convert table rows into pipe-delimited lines before stripping tags
  text = text.replace(/<tr[^>]*>([\s\S]*?)<\/tr>/gi, (_, rowHtml) => {
    const cells = [];
    const cellRe = /<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi;
    let m;
    while ((m = cellRe.exec(rowHtml)) !== null) {
      cells.push(stripTags(m[1]));
    }
    return cells.length ? `\n| ${cells.join(' | ')} |\n` : '\n';
  });

  // Convert headings and list items into distinct lines
  text = text.replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, lvl, inner) => `\n${'#'.repeat(Number(lvl))} ${stripTags(inner)}\n`);
  text = text.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, inner) => `\n- ${stripTags(inner)}\n`);
  text = text.replace(/<(?:p|br|div|hr)[^>]*\/?>/gi, '\n');

  return decodeEntities(text.replace(/<[^>]+>/g, ''))
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}

function extractPageId(url) {
  if (!url) return null;
  const m = String(url).match(/\/pages\/(\d+)/);
  return m ? m[1] : null;
}

function extractPageUrls(versionDescription) {
  const desc = String(versionDescription || '');
  const specMatch = desc.match(/^Spec:\s*(https?:\/\/\S+)/im);
  const decisionsMatch = desc.match(/^Decisions:\s*(https?:\/\/\S+)/im);
  const specUrl = specMatch ? specMatch[1].trim() : null;
  const decisionsUrl = decisionsMatch ? decisionsMatch[1].trim() : null;

  return {
    specUrl,
    decisionsUrl,
    specPageId: extractPageId(specUrl),
    decisionsPageId: extractPageId(decisionsUrl)
  };
}

async function getPage(pageId, requestConfluence = defaultRequestConfluence) {
  const res = await requestConfluence(api.route`/wiki/api/v2/pages/${pageId}?body-format=storage`);
  if (!res.ok) {
    const err = new Error(`Confluence page unreadable (HTTP ${res.status})`);
    err.status = res.status;
    throw err;
  }
  const data = await res.json();
  const base = data._links?.base || '';
  const webui = data._links?.webui || '';
  const url = webui.startsWith('http') ? webui : `${base}${webui}`;

  return {
    id: String(data.id),
    title: data.title || '',
    url,
    bodyText: storageToStructuredText(data.body?.storage?.value || '')
  };
}

function parseSpec(page) {
  const lines = String(page?.bodyText || '').split('\n');
  const requirements = [];
  const outOfScope = [];
  let section = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    const headingText = line.replace(/^#+\s*/, '').toLowerCase();
    if (/^#+\s*/.test(line) || /^(in scope|out of scope)$/i.test(line)) {
      if (headingText.includes('out of scope')) {
        section = 'out';
        continue;
      }
      if (headingText.includes('in scope')) {
        section = 'in';
        continue;
      }
      if (/^#+\s*/.test(line)) {
        section = null;
        continue;
      }
    }

    if (section === 'in') {
      const cleaned = line.replace(/^[-*]\s*/, '').replace(/^\|/, '').replace(/\|$/, '').trim();
      const reqMatch = cleaned.match(/^(R\d+)\b[\s:—–|-]*(.+)$/i);
      if (reqMatch) {
        requirements.push({
          id: reqMatch[1].toUpperCase(),
          text: cleaned
        });
      }
    } else if (section === 'out') {
      const cleaned = line.replace(/^[-*]\s*/, '').trim();
      const kwMatch = cleaned.match(/keywords:\s*(.+)$/i);
      if (kwMatch) {
        const keywords = kwMatch[1]
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean);
        outOfScope.push({ text: cleaned, keywords });
      }
    }
  }

  return { requirements, outOfScope };
}

function parseDecisions(page) {
  const lines = String(page?.bodyText || '').split('\n');
  const decisions = [];

  for (const line of lines) {
    if (!line.startsWith('|')) continue;
    const cells = line
      .split('|')
      .map((c) => c.trim())
      .filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);

    if (cells.length < 4) continue;
    const [id, decision, status, keywordsRaw] = cells;
    if (/^id$/i.test(id) || /^-+$/.test(id)) continue;

    const normalizedStatus = /^superseded$/i.test(status) ? 'Superseded' : 'Active';
    const keywords = String(keywordsRaw || '')
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);

    decisions.push({
      id,
      decision,
      status: normalizedStatus,
      keywords,
      pageId: String(page?.id || ''),
      pageUrl: String(page?.url || '')
    });
  }

  return decisions;
}

module.exports = {
  extractPageUrls,
  getPage,
  parseDecisions,
  parseSpec,
  storageToStructuredText
};
