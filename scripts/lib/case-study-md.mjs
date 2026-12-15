// Shared by scripts/sync-case-studies.mjs: turns one Notion row into
// content/case-studies/<slug>.md. Values are written exactly as they are in
// Notion (JSON-quoted, which YAML reads as plain strings), never reworded.

const q = (v) => JSON.stringify(v ?? '');

/** "value | label" lines (Notion "Key stats") -> [{ value, label }] */
export function parseKeyStats(text) {
  return String(text ?? '')
    .split(/\r?\n|<br\s*\/?>/i)
    .map((l) => l.replace(/\\\|/g, '|').trim())
    .filter(Boolean)
    .map((l) => {
      const i = l.indexOf('|');
      return i === -1 ? { value: l, label: '' } : { value: l.slice(0, i).trim(), label: l.slice(i + 1).trim() };
    });
}

function imageYaml(img, indent) {
  const pad = ' '.repeat(indent);
  const lines = [`${pad}- src: ${q(img.src)}`, `${pad}  width: ${img.width}`, `${pad}  height: ${img.height}`, `${pad}  alt: ${q(img.alt)}`];
  if (img.widths?.length) lines.push(`${pad}  widths: [${img.widths.join(', ')}]`);
  return lines.join('\n');
}

/**
 * @param {object} cs  { title, slug, oneLiner, tldr, tags[], client, role, years, markets,
 *                       keyStats[], seoTitle, metaDescription, claimsCheck, status, priority,
 *                       publishedAt, updatedAt, heroImage?, images[] }
 * @param {string} body  page body as markdown (review-notes callouts already removed)
 */
export function buildCaseStudyFile(cs, body) {
  const fm = [
    '---',
    '# Synced from Notion "Case studies — CMS" by scripts/sync-case-studies.mjs.',
    '# Edit the copy in Notion and re-sync; edits made here are overwritten.',
    `title: ${q(cs.title)}`,
    `slug: ${q(cs.slug)}`,
    `oneLiner: ${q(cs.oneLiner)}`,
    `tldr: ${q(cs.tldr)}`,
    `tags: [${(cs.tags ?? []).map(q).join(', ')}]`,
    `client: ${q(cs.client)}`,
    `role: ${q(cs.role)}`,
    `years: ${q(cs.years)}`,
    `markets: ${q(cs.markets)}`,
    'keyStats:' + (cs.keyStats?.length ? '' : ' []'),
    ...(cs.keyStats ?? []).map((s) => `  - value: ${q(s.value)}\n    label: ${q(s.label)}`),
    `seoTitle: ${q(cs.seoTitle)}`,
    `metaDescription: ${q(cs.metaDescription)}`,
    `claimsCheck: ${q(cs.claimsCheck)}`,
    `status: ${q(cs.status)}`,
    `priority: ${cs.priority ?? 99}`,
    `publishedAt: ${q(cs.publishedAt)}`,
    `updatedAt: ${q(cs.updatedAt)}`,
    ...(cs.heroImage ? ['heroImage:', imageYaml(cs.heroImage, 2).replace(/^  - /, '  ').replace(/\n    /g, '\n  ')] : []),
    'images:' + (cs.images?.length ? '' : ' []'),
    ...(cs.images ?? []).map((img) => imageYaml(img, 2)),
    '---',
    '',
  ];
  return fm.join('\n') + body.trim() + '\n';
}
