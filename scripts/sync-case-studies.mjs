// Re-sync case studies from the Notion database "Case studies — CMS".
//
//   NOTION_TOKEN=secret_xxx npm run sync
//   NOTION_TOKEN=secret_xxx npm run sync -- --status="Cecilia review"   (preview drafts too)
//
// Reads rows whose Status is "Ready to publish" or "Live" (plus any --status you add),
// writes content/case-studies/<Slug>.md and downloads "Hero image" and "Images" into
// public/case-studies/<slug>/ with WebP and AVIF copies. The site build reads only
// those files: the Notion token is never part of the deployed site.
//
// The copy is written as it is in Notion. The only thing removed is a yellow
// "Review notes" callout. Files for rows that no longer qualify are deleted.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import sharp from 'sharp';
import { buildCaseStudyFile, parseKeyStats } from './lib/case-study-md.mjs';

const DATA_SOURCE_ID = '4365e114-af18-81a2-a745-000b90e6157e';
const NOTION_VERSION = '2025-09-03';
const CONTENT_DIR = 'content/case-studies';
const PUBLIC_DIR = 'public/case-studies';
const WIDTHS = [480, 960, 1600];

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

/** Returns markdown; body images are downloaded through `saveImage`. */
async function blocksToMd(blocks, saveImage, depth = 0) {
  const lines = [];
  const indent = '  '.repeat(depth);
  let n = 0;
  for (const b of blocks) {
    if (b.type !== 'numbered_list_item') n = 0;
    if (isReviewNote(b)) continue;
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
      case 'image': {
        const caption = plain(v.caption).trim();
        const img = await saveImage(v.type === 'file' ? v.file.url : v.external.url, caption);
        if (img) lines.push(`![${img.alt}](${img.src})`, '');
        break;
      }
      default: break; // other block types are not used by the template
    }
    if (b.has_children && b.type !== 'callout') {
      const kids = await blocksToMd(await children(b.id), saveImage, depth + 1);
      if (kids.trim()) lines.push(kids);
    }
    // close a list before the next non-list block
    const next = blocks[blocks.indexOf(b) + 1];
    if (/list_item/.test(b.type) && (!next || !/list_item/.test(next.type)) && depth === 0) lines.push('');
  }
  return lines.join('\n').replace(/\n{3,}/g, '\n\n');
}

/* ---------- Images ---------- */
async function downloadImage(url, dir, baseName, alt) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Image download failed: ${res.status} ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const meta = await sharp(buf).metadata();
  const ext = { jpeg: '.jpg', png: '.png', webp: '.webp', gif: '.gif', avif: '.avif' }[meta.format] ?? extname(new URL(url).pathname) ?? '.jpg';
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, baseName + ext), buf);
  const widths = WIDTHS.filter((w) => w < meta.width).concat(meta.width);
  for (const w of widths) {
    const img = sharp(buf).resize({ width: w });
    await img.clone().webp({ quality: 78 }).toFile(join(dir, `${baseName}-${w}.webp`));
    await img.clone().avif({ quality: 55 }).toFile(join(dir, `${baseName}-${w}.avif`));
  }
  const slug = dir.split('/').pop();
  return { src: `/case-studies/${slug}/${baseName}${ext}`, width: meta.width, height: meta.height, alt, widths };
}

const fileUrl = (f) => (f.type === 'file' ? f.file.url : f.external.url);
const fileAlt = (f) => f.name.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').trim();

/* ---------- Run ---------- */
const existingDates = {};
if (existsSync(CONTENT_DIR)) {
  for (const f of readdirSync(CONTENT_DIR)) {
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
  const dir = join(PUBLIC_DIR, slug);
  rmSync(dir, { recursive: true, force: true });

  const heroFiles = prop(page, 'Hero image') || [];
  const heroImage = heroFiles[0] ? await downloadImage(fileUrl(heroFiles[0]), dir, 'hero', fileAlt(heroFiles[0])) : undefined;
  const images = [];
  for (const [i, f] of (prop(page, 'Images') || []).entries()) images.push(await downloadImage(fileUrl(f), dir, `image-${i + 1}`, fileAlt(f)));

  let bodyImg = 0;
  const saveImage = (url, caption) => downloadImage(url, dir, `body-${++bodyImg}`, caption);
  const body = await blocksToMd(await children(page.id), saveImage);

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
    heroImage,
    images,
  };
  writeFileSync(join(CONTENT_DIR, `${slug}.md`), buildCaseStudyFile(cs, body));
  kept.add(slug);
  console.log(`Wrote ${slug} (${cs.status})`);
}

// Homepage card copy (Card title, Card summary, Card tags, Years) for every row that has a
// Card title, whatever its status, so the homepage cards always use the Notion words.
const allRows = [];
cursor = undefined;
do {
  const r = await notion(`data_sources/${DATA_SOURCE_ID}/query`, { start_cursor: cursor });
  allRows.push(...r.results);
  cursor = r.has_more ? r.next_cursor : undefined;
} while (cursor);
const homeCards = {};
for (const page of allRows) {
  const slug = prop(page, 'Slug');
  const title = prop(page, 'Card title');
  if (!slug || !title) continue;
  homeCards[slug] = { title, summary: prop(page, 'Card summary'), tags: prop(page, 'Card tags') || [], years: prop(page, 'Years') };
}
writeFileSync('content/home-cards.json', JSON.stringify(homeCards, null, 2) + '\n');
console.log(`Wrote content/home-cards.json (${Object.keys(homeCards).length} cards)`);

for (const f of readdirSync(CONTENT_DIR)) {
  const slug = f.replace(/\.md$/, '');
  if (!kept.has(slug)) {
    rmSync(join(CONTENT_DIR, f));
    rmSync(join(PUBLIC_DIR, slug), { recursive: true, force: true });
    console.log(`Removed ${slug} (no longer ${statuses.join(' / ')})`);
  }
}
