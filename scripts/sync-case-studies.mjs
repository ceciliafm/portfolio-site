// Re-sync case studies from the Notion database "Case studies — CMS".
//
//   NOTION_TOKEN=secret_xxx npm run sync
//   NOTION_TOKEN=secret_xxx npm run sync -- --status="Cecilia review"   (preview drafts too)
//
// Reads rows whose Status is "Ready to publish" or "Live" (plus any --status you add)
// and writes content/case-studies/<Slug>.md. The site build reads only those files:
// the Notion token is never part of the deployed site.
//
// MEDIA RULE: words come from Notion; images and videos never do. Media come only from
// ~/Desktop/Portfolio website assets/case-studies/<slug>/ via `npm run media -- <slug>`
// (see scripts/import-media.mjs). Image blocks, "Hero image" and "Images" in Notion are ignored.
//
// The copy is written as it is in Notion. Removed: the yellow "Review notes" callout and
// toggles (used for old versions and notes). Files for rows that no longer qualify are deleted.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { buildCaseStudyFile, parseKeyStats } from './lib/case-study-md.mjs';

const DATA_SOURCE_ID = '4365e114-af18-81a2-a745-000b90e6157e';
const NOTION_VERSION = '2025-09-03';
const CONTENT_DIR = 'content/case-studies';

const token = process.env.NOTION_TOKEN;
if (!token) {
  console.error('Set NOTION_TOKEN (a Notion integration that has access to "Case studies — CMS"). See README.md.');
  process.exit(1);
}
const extraStatuses = process.argv
  .filter((a) => a.startsWith('--status='))
  .map((a) => a.slice('--status='.length).replace(/^"|"$/g, ''));
const statuses = ['Ready to publish', 'Live', ...extraStatuses];

async function notion(path, body) {
  const res = await fetch(`https://api.notion.com/v1/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`Notion ${path}: ${res.status} ${await res.text()}`);
  return res.json();
}

/* ---------- Properties ---------- */
const plain = (rt = []) => rt.map((t) => t.plain_text).join('');
function prop(page, name) {
  const p = page.properties[name];
  if (!p) return '';
  switch (p.type) {
    case 'title': return plain(p.title).trim();
    case 'rich_text': return plain(p.rich_text).trim();
    case 'select': return p.select?.name ?? '';
    case 'multi_select': return p.multi_select.map((o) => o.name);
    case 'number': return p.number;
    case 'url': return p.url ?? '';
    case 'files': return p.files;
    case 'last_edited_time': return p.last_edited_time;
    default: return '';
  }
}

/* ---------- Blocks to markdown ---------- */
function richToMd(rt = []) {
  return rt
    .map((t) => {
      let s = t.plain_text;
      if (!s) return '';
      if (t.annotations?.code) s = '`' + s + '`';
      // keep surrounding spaces outside the markers so "**bold** text" stays valid
      const wrap = (m) => { const lead = s.match(/^\s*/)[0]; const trail = s.match(/\s*$/)[0]; s = lead + m + s.trim() + m + trail; };
      if (t.annotations?.bold) wrap('**');
      if (t.annotations?.italic) wrap('_');
      if (t.href) s = `[${s}](${t.href})`;
      return s;
    })
    .join('');
}

async function children(id) {
  const out = [];
  let cursor;
  do {
    const r = await notion(`blocks/${id}/children?page_size=100${cursor ? `&start_cursor=${cursor}` : ''}`);
    out.push(...r.results);
    cursor = r.has_more ? r.next_cursor : undefined;
  } while (cursor);
  return out;
}

const isReviewNote = (b) =>
  b.type === 'callout' &&
  (b.callout.color?.startsWith('yellow') || /^review notes/i.test(plain(b.callout.rich_text).trim()));

/** Returns markdown. Image, video and file blocks are skipped (media rule). */
async function blocksToMd(blocks, depth = 0) {
  const lines = [];
  const indent = '  '.repeat(depth);
  let n = 0;
  for (const b of blocks) {
    if (b.type !== 'numbered_list_item') n = 0;
    if (isReviewNote(b) || b.type === 'toggle') continue;
    const v = b[b.type] ?? {};
    let text = '';
    switch (b.type) {
      case 'paragraph': text = richToMd(v.rich_text); lines.push(indent + text, ''); break;
      case 'heading_1':
      case 'heading_2': lines.push(`## ${richToMd(v.rich_text)}`, ''); break;
      case 'heading_3': lines.push(`### ${richToMd(v.rich_text)}`, ''); break;
      case 'bulleted_list_item': lines.push(`${indent}- ${richToMd(v.rich_text)}`); break;
      case 'numbered_list_item': lines.push(`${indent}${++n}. ${richToMd(v.rich_text)}`); break;
      case 'quote': lines.push(`> ${richToMd(v.rich_text)}`, ''); break;
      case 'callout': lines.push(`> ${richToMd(v.rich_text)}`, ''); break;
      case 'divider': lines.push('---', ''); break;
      default: break; // images, videos, files and other block types are not used (media come from the assets folder)
    }
    if (b.has_children && b.type !== 'callout') {
      const kids = await blocksToMd(await children(b.id), depth + 1);
      if (kids.trim()) lines.push(kids);
    }
    // close a list before the next non-list block
    const next = blocks[blocks.indexOf(b) + 1];
    if (/list_item/.test(b.type) && (!next || !/list_item/.test(next.type)) && depth === 0) lines.push('');
  }
  return lines.join('\n').replace(/\n{3,}/g, '\n\n');
}

/* ---------- Run ---------- */
const existingDates = {};
if (existsSync(CONTENT_DIR)) {
  for (const f of readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.md'))) {
    const m = readFileSync(join(CONTENT_DIR, f), 'utf8').match(/^publishedAt: "(.*)"$/m);
    if (m) existingDates[f.replace(/\.md$/, '')] = m[1];
  }
}

const pages = [];
let cursor;
do {
  const r = await notion(`data_sources/${DATA_SOURCE_ID}/query`, {
    filter: { or: statuses.map((s) => ({ property: 'Status', select: { equals: s } })) },
    start_cursor: cursor,
  });
  pages.push(...r.results);
  cursor = r.has_more ? r.next_cursor : undefined;
} while (cursor);

mkdirSync(CONTENT_DIR, { recursive: true });
const kept = new Set();
for (const page of pages) {
  const slug = prop(page, 'Slug');
  if (!slug) { console.warn(`Skipped "${prop(page, 'Title')}": no Slug.`); continue; }
  const body = await blocksToMd(await children(page.id));

  const cs = {
    title: prop(page, 'Title'),
    slug,
    oneLiner: prop(page, 'One-liner'),
    tldr: prop(page, 'TL;DR'),
    tags: prop(page, 'Tags') || [],
    client: prop(page, 'Client'),
    role: prop(page, 'Role'),
    years: prop(page, 'Years'),
    markets: prop(page, 'Markets'),
    keyStats: parseKeyStats(prop(page, 'Key stats')),
    seoTitle: prop(page, 'SEO title'),
    metaDescription: prop(page, 'Meta description'),
    claimsCheck: prop(page, 'Claims check'),
    status: prop(page, 'Status'),
    priority: prop(page, 'Priority'),
    // First sync date is kept as the publish date; Notion's last edit is the modified date.
    publishedAt: existingDates[slug] ?? new Date().toISOString().slice(0, 10),
    updatedAt: String(prop(page, 'Last edited')).slice(0, 10),
  };
  writeFileSync(join(CONTENT_DIR, `${slug}.md`), buildCaseStudyFile(cs, body));
  kept.add(slug);
  console.log(`Wrote ${slug} (${cs.status})`);
}

// Homepage card copy ([Homepage] Card title, Card summary, Card tags, plus Years) for every row
// that has a card title, whatever its status, so the homepage cards always use the Notion words.
// Cecilia renamed the three card fields on 30 Dec ("Card title" -> "[Homepage] Card title" etc.).
const CARD = { title: '[Homepage] Card title', summary: '[Homepage] Card summary', tags: '[Homepage] Card tags' };
const allRows = [];
cursor = undefined;
do {
  const r = await notion(`data_sources/${DATA_SOURCE_ID}/query`, { start_cursor: cursor });
  allRows.push(...r.results);
  cursor = r.has_more ? r.next_cursor : undefined;
} while (cursor);
// Stop if a card field is missing from the database (renamed again) or comes back empty on
// every row: writing home-cards.json then would silently drop the cards' Notion words.
for (const name of Object.values(CARD)) {
  if (!allRows.some((pg) => name in pg.properties)) throw new Error(`Notion has no property "${name}". Was it renamed? home-cards.json not written.`);
  if (!allRows.some((pg) => { const v = prop(pg, name); return Array.isArray(v) ? v.length : v; }))
    throw new Error(`"${name}" is empty on every row. home-cards.json not written.`);
}
const homeCards = {};
for (const page of allRows) {
  const slug = prop(page, 'Slug');
  const title = prop(page, CARD.title);
  if (!slug || !title) continue;
  const card = { title, summary: prop(page, CARD.summary), tags: prop(page, CARD.tags) || [], years: prop(page, 'Years') };
  const empty = ['summary', 'tags'].filter((k) => (Array.isArray(card[k]) ? !card[k].length : !card[k]));
  if (empty.length) throw new Error(`Row ${slug} has a card title but empty ${empty.map((k) => CARD[k]).join(' and ')}. home-cards.json not written.`);
  homeCards[slug] = card;
}
writeFileSync('content/home-cards.json', JSON.stringify(homeCards, null, 2) + '\n');
console.log(`Wrote content/home-cards.json (${Object.keys(homeCards).length} cards)`);

for (const f of readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.md'))) {
  const slug = f.replace(/\.md$/, '');
  if (!kept.has(slug)) {
    rmSync(join(CONTENT_DIR, f));
    console.log(`Removed ${slug} (no longer ${statuses.join(' / ')})`);
  }
}
