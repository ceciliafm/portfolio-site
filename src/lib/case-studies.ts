/**
 * Case study helpers: which entries build, related entries, and the body
 * renderer that turns plain markdown into the template's blocks.
 *
 * Markdown conventions (all optional, all written in Notion as normal text):
 * - "## FAQ" section: paragraphs that start with a bold question become an accordion.
 * - A list where every item starts with inline code (`T1` Title card) becomes the
 *   numbered step / process component (rounded chips with short codes).
 * - A list where every item is "value | label" becomes stat tiles.
 * - A quote block becomes a pull quote. A quote block that ends
 *   "— Name, Title, Company" becomes a testimonial.
 * - Media never come from the markdown or Notion. They come from
 *   content/case-studies/<slug>.media.json (built by `npm run media -- <slug>` from
 *   ~/Desktop/Portfolio website assets/case-studies/<slug>/) and are placed at the
 *   end of the "## Section" they are listed under.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { markdownToHast, hastToHtml } from 'satteri';
import { existsSync, readFileSync } from 'node:fs';
import { parseTestimonial, testimonialHtml } from './testimonial';

export type CaseStudy = CollectionEntry<'caseStudies'>;
export type CaseImage = { src: string; width: number; height: number; alt: string; widths?: number[] };
export type MediaItem = CaseImage & { type?: 'video' | 'figure'; poster?: string; label?: string; caption?: string; autoplay?: boolean };
export type MediaBlock = (MediaItem & { type: 'figure' | 'video' }) | { type: 'row'; caption?: string; items: MediaItem[] };
export type CaseMedia = { hero: MediaItem[]; sections: Record<string, MediaBlock[]>; gallery: MediaBlock[] };

/** Media placement for a case study, or an empty set when it has none. */
export function getMedia(slug: string): CaseMedia {
  const p = `content/case-studies/${slug}.media.json`;
  if (!existsSync(p)) return { hero: [], sections: {}, gallery: [] };
  const m = JSON.parse(readFileSync(p, 'utf8'));
  const ready = (i: any) => !!i?.src; // only items the import script has processed
  const clean = (blocks: any[]) =>
    blocks
      .map((b) => (b.type === 'row' ? { ...b, items: b.items.filter(ready) } : b))
      .filter((b) => (b.type === 'row' ? b.items.length > 0 : ready(b)));
  const sections: CaseMedia['sections'] = {};
  for (const [k, blocks] of Object.entries<any[]>(m.sections ?? {})) sections[k.toLowerCase()] = clean(blocks);
  return { hero: (m.hero ?? []).filter(ready), sections, gallery: clean(m.gallery ?? []) };
}

export const PUBLISHED_STATUSES = ['Ready to publish', 'Live'];

/**
 * Production builds (VERCEL_ENV=production) only build Ready/Live rows.
 * Preview and local builds also build any other row that was synced
 * (e.g. with --status="Cecilia review"); those pages are marked noindex.
 */
const isProduction = process.env.VERCEL_ENV === 'production' || process.env.CASE_STUDIES_PUBLISHED_ONLY === '1';
export const isPublished = (cs: CaseStudy) => PUBLISHED_STATUSES.includes(cs.data.status);

export async function getCaseStudies(): Promise<CaseStudy[]> {
  const all = await getCollection('caseStudies');
  return all
    .filter((cs) => !isProduction || isPublished(cs))
    .sort((a, b) => (a.data.priority ?? 99) - (b.data.priority ?? 99) || a.data.title.localeCompare(b.data.title));
}

export function relatedTo(cs: CaseStudy, all: CaseStudy[], max = 2): CaseStudy[] {
  return all
    .filter((o) => o.id !== cs.id)
    .map((o) => ({ o, shared: o.data.tags.filter((t) => cs.data.tags.includes(t)).length }))
    .filter((x) => x.shared > 0)
    .sort((a, b) => b.shared - a.shared || (a.o.data.priority ?? 99) - (b.o.data.priority ?? 99))
    .slice(0, max)
    .map((x) => x.o);
}

export const tagSlug = (t: string) =>
  t.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** "Tide (UK business finance platform)" -> { name: "Tide", description: "UK business finance platform" } */
export function clientParts(client: string) {
  const m = client.match(/^(.*?)\s*\((.*)\)\s*$/);
  return m ? { name: m[1].trim(), description: m[2].trim() } : { name: client.trim(), description: '' };
}

/* ---------- Responsive image markup (shared with the hero) ---------- */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export function pictureHtml(img: CaseImage, sizes: string, opts: { eager?: boolean; cls?: string } = {}) {
  const base = img.src.replace(/\.[a-z0-9]+$/i, '');
  const set = (ext: string) => (img.widths ?? []).map((w) => `${base}-${w}.${ext} ${w}w`).join(', ');
  const sources = img.widths?.length
    ? `<source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><source type="image/webp" srcset="${set('webp')}" sizes="${sizes}">`
    : '';
  const loading = opts.eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
  return `<picture>${sources}<img src="${esc(img.src)}" alt="${esc(img.alt)}" width="${img.width}" height="${img.height}" ${loading} decoding="async"${opts.cls ? ` class="${opts.cls}"` : ''}></picture>`;
}

export const isPortrait = (img: { width: number; height: number }) => img.height > img.width * 1.15;

function frameHtml(item: MediaItem, sizes: string) {
  if (item.type === 'video' || /\.mp4$/i.test(item.src)) {
    const label = esc(item.label ?? item.caption ?? '');
    const poster = item.poster ? ` poster="${esc(item.poster)}"` : '';
    // "autoplay": false in the manifest = click to play, with sound and controls (Cecilia, 30 Dec).
    if (item.autoplay === false)
      return `<video class="cs-video" src="${esc(item.src)}"${poster} width="${item.width}" height="${item.height}" playsinline controls preload="none" aria-label="${label}"></video>`;
    return `<video class="cs-video" src="${esc(item.src)}"${poster} width="${item.width}" height="${item.height}" muted loop playsinline controls preload="none" aria-label="${label}" data-autoplay></video>`;
  }
  return pictureHtml(item, sizes);
}

/** A media block from the media file: a wide figure, a single video, or a row of 9:16 frames. */
export function mediaBlockHtml(block: MediaBlock): string {
  if (block.type === 'row') {
    const n = Math.min(block.items.length, 4);
    const cap = block.caption ? `<figcaption>${esc(block.caption)}</figcaption>` : '';
    return `<figure class="cs-row reveal"><div class="cs-phones" data-items="${n}">${block.items
      .map((i) => `<div class="cs-phone">${frameHtml(i, '(min-width: 760px) 260px, 30vw')}${!block.caption && i.caption ? `<p class="cs-phone-cap">${esc(i.caption)}</p>` : ''}</div>`)
      .join('')}</div>${cap}</figure>`;
  }
  const portrait = isPortrait(block);
  const cap = block.caption ? `<figcaption>${esc(block.caption)}</figcaption>` : '';
  return `<figure class="${portrait ? 'cs-figure cs-figure-single-phone' : 'cs-figure'} reveal">${frameHtml(block, '(min-width: 1100px) 1040px, 92vw')}${cap}</figure>`;
}

/* ---------- Body renderer ---------- */
type Node = { type: string; tagName?: string; value?: string; properties?: Record<string, any>; children?: Node[] };

const el = (tagName: string, properties: Record<string, any>, children: Node[]): Node => ({ type: 'element', tagName, properties, children });
const txt = (value: string): Node => ({ type: 'text', value });
const isEl = (n: Node | undefined, tag?: string) => !!n && n.type === 'element' && (!tag || n.tagName === tag);
const textOf = (n: Node): string => (n.type === 'text' ? n.value ?? '' : (n.children ?? []).map(textOf).join(''));
const elements = (nodes: Node[] = []) => nodes.filter((n) => n.type === 'element');
const trimText = (nodes: Node[]) => {
  const out = nodes.map((n) => ({ ...n }));
  if (out[0]?.type === 'text') out[0] = txt((out[0].value ?? '').replace(/^\s+/, ''));
  return out.filter((n) => !(n.type === 'text' && !n.value));
};
export const slugify = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function liParts(li: Node) {
  // A tight list item holds inline nodes; a loose one wraps them in <p>.
  const kids = elements(li.children).length === 1 && isEl(elements(li.children)[0], 'p') ? elements(li.children)[0].children ?? [] : li.children ?? [];
  return kids.filter((n) => !(n.type === 'text' && !n.value?.trim()) || kids.indexOf(n) > 0);
}

function stepsList(list: Node): Node | null {
  const items = elements(list.children).filter((n) => isEl(n, 'li'));
  if (items.length < 2) return null;
  const parts = items.map(liParts);
  if (!parts.every((p) => isEl(p.find((n) => n.type === 'element' || (n.value ?? '').trim())!, 'code'))) return null;
  return el(
    'ol',
    { className: ['cs-steps'] },
    parts.map((p, i) => {
      const first = p.findIndex((n) => isEl(n, 'code'));
      const code = textOf(p[first]);
      return el('li', { className: ['cs-step', 'reveal'], style: `--delay:${i * 50}ms` }, [
        el('span', { className: ['cs-step-code'] }, [txt(code)]),
        el('span', { className: ['cs-step-label'] }, trimText(p.slice(first + 1))),
      ]);
    }),
  );
}

function statList(list: Node): Node | null {
  const items = elements(list.children).filter((n) => isEl(n, 'li'));
  if (items.length < 2 || items.length > 6) return null;
  const pairs = items.map((li) => textOf(li).trim().match(/^(.{1,16}?)\s+\|\s+(.+)$/));
  if (!pairs.every(Boolean)) return null;
  return el(
    'ul',
    { className: ['stat-grid', 'cs-inline-stats'] },
    pairs.map((m, i) =>
      el('li', { className: ['stat-tile', 'glass', 'reveal'], style: `--delay:${(i % 3) * 60}ms` }, [
        el('p', { className: ['stat-value'] }, [txt(m![1])]),
        el('p', { className: ['stat-label'] }, [txt(m![2])]),
      ]),
    ),
  );
}

/** "Results" section: a list whose items all start with "**Label:** text" becomes a results panel
 *  (label as a cobalt eyebrow, the text large). The paragraph right after it becomes the takeaway line. */
function resultsList(list: Node): Node | null {
  const items = elements(list.children).filter((n) => isEl(n, 'li'));
  if (items.length < 2 || items.length > 6) return null;
  const parts = items.map((li) => {
    const kids = (li.children ?? []).filter((c) => !(c.type === 'text' && !(c.value ?? '').trim()));
    const first = kids[0];
    if (!first || !isEl(first, 'strong')) return null;
    const label = textOf(first).trim().replace(/:$/, '');
    if (!textOf(first).trim().endsWith(':')) return null;
    const rest = trimText(kids.slice(1));
    // keep "up from 9" / "down from 10" together so the comparison never splits across lines
    for (const c of rest) if (c.type === 'text' && c.value) c.value = c.value.replace(/\b(up|down) from (\S+)/g, '$1\u00a0from\u00a0$2');
    return { label, rest };
  });
  if (!parts.every(Boolean)) return null;
  return el(
    'ul',
    { className: ['cs-results-grid'] },
    parts.map((x, i) =>
      el('li', { className: ['cs-result', 'reveal'], style: `--delay:${(i % 4) * 60}ms` }, [
        el('p', { className: ['cs-result-label'] }, [txt(x!.label)]),
        el('p', { className: ['cs-result-text'] }, x!.rest),
      ]),
    ),
  );
}

/** "Key decisions" section: a list whose items all start with a bold sentence becomes numbered cards
 *  (number in cobalt, the bold sentence as the card title, the rest as its text). */
function decisionsList(list: Node): Node | null {
  const items = elements(list.children).filter((n) => isEl(n, 'li'));
  if (items.length < 2 || items.length > 8) return null;
  const parts = items.map((li) => {
    const kids = (li.children ?? []).filter((c) => !(c.type === 'text' && !(c.value ?? '').trim()));
    const first = kids[0];
    if (!first || !isEl(first, 'strong')) return null;
    return { title: first.children ?? [], rest: trimText(kids.slice(1)) };
  });
  if (!parts.every(Boolean)) return null;
  return el(
    'ol',
    { className: ['cs-decisions'] },
    parts.map((x, i) =>
      el('li', { className: ['cs-decision', 'reveal'], style: `--delay:${(i % 2) * 60}ms` }, [
        el('span', { className: ['cs-decision-num'], ariaHidden: 'true' }, [txt(String(i + 1).padStart(2, '0'))]),
        el('h3', { className: ['cs-decision-title'] }, x!.title),
        el('p', { className: ['cs-decision-text'] }, x!.rest),
      ]),
    ),
  );
}

function pullQuote(bq: Node): Node {
  const t = parseTestimonial(textOf(bq).trim());
  if (t) return { type: 'raw', value: testimonialHtml(t, 'large') } as Node;
  return el('figure', { className: ['cs-pullquote', 'reveal'] }, [el('blockquote', {}, elements(bq.children))]);
}

export interface RenderedBody {
  html: string;
  faqHtml: string;
  faq: { question: string; answer: string }[];
  headings: { id: string; text: string }[];
}

/** Renders the markdown body. The FAQ section is returned separately so it sits after the media blocks. */
export function renderBody(markdown: string, media: CaseMedia['sections'] = {}): RenderedBody {
  const tree = markdownToHast(markdown) as unknown as Node;
  const main: Node[] = [];
  const faqNodes: Node[] = [];
  const faq: RenderedBody['faq'] = [];
  const headings: RenderedBody['headings'] = [];
  let inFaq = false;
  // media listed under a section heading go at the end of that section
  let section = '';
  let paras = 0;
  let resultsPanel: Node | null = null; // open results panel; the next paragraph joins it as the takeaway
  const blocksHere = () => media[section.toLowerCase()] ?? [];
  const flushMedia = () => {
    for (const b of blocksHere()) if ((b as any).afterParagraph == null) main.push({ type: 'raw', value: mediaBlockHtml(b) } as Node);
    section = '';
    paras = 0;
    resultsPanel = null;
  };
  // a block with "afterParagraph": n sits right after the section's nth paragraph
  const placeAfterParagraph = () => {
    for (const b of blocksHere()) if ((b as any).afterParagraph === paras) main.push({ type: 'raw', value: mediaBlockHtml(b) } as Node);
  };

  for (const n of tree.children ?? []) {
    if (n.type !== 'element') continue;
    if (n.tagName === 'h2' || n.tagName === 'h1') flushMedia();
    const target = inFaq ? faqNodes : main;

    if (n.tagName === 'h1') n.tagName = 'h2'; // the page has one H1: the title
    if (n.tagName === 'h2') {
      const text = textOf(n).trim();
      inFaq = /^faq$|^frequently asked questions$/i.test(text);
      if (inFaq) continue; // the FAQ block renders its own heading
      section = text;
      const id = slugify(text);
      headings.push({ id, text });
      main.push(el('h2', { id, className: ['reveal'] }, n.children ?? []));
      continue;
    }

    if (inFaq && n.tagName === 'p') {
      const first = elements(n.children)[0];
      const startsBold = first && isEl(first, 'strong') && (n.children ?? []).indexOf(first) === 0;
      if (startsBold) {
        const question = textOf(first).trim();
        const rest = trimText((n.children ?? []).slice(1));
        const answer = rest.map(textOf).join('').trim();
        faq.push({ question, answer });
        faqNodes.push(
          el('details', { className: ['cs-faq-item'] }, [
            el('summary', {}, [el('span', {}, [txt(question)]), el('span', { className: ['cs-faq-icon'], ariaHidden: 'true' }, [])]),
            el('div', { className: ['cs-faq-answer'] }, [el('p', {}, rest)]),
          ]),
        );
        continue;
      }
      // a plain paragraph in the FAQ continues the previous answer
      const last = faqNodes[faqNodes.length - 1];
      if (last) {
        elements(last.children).find((c) => isEl(c, 'div'))?.children?.push(n);
        if (faq.length) faq[faq.length - 1].answer += ' ' + textOf(n).trim();
        continue;
      }
    }

    if ((n.tagName === 'ul' || n.tagName === 'ol') && !inFaq && /^results$/i.test(section.trim())) {
      const grid = resultsList(n);
      if (grid) {
        resultsPanel = el('section', { className: ['cs-results', 'reveal'], ariaLabel: 'Results' }, [
          el('span', { className: ['cs-results-motif'], ariaHidden: 'true' }, [0, 1, 2, 3].map(() => el('i', {}, []))),
          grid,
        ]);
        main.push(resultsPanel);
        continue;
      }
    }
    if ((n.tagName === 'ul' || n.tagName === 'ol') && !inFaq && /^key decisions$/i.test(section.trim())) {
      const cards = decisionsList(n);
      if (cards) { main.push(cards); continue; }
    }
    if (resultsPanel && n.tagName === 'p') {
      resultsPanel.children!.push(el('p', { className: ['cs-results-takeaway'] }, n.children ?? []));
      resultsPanel = null;
      continue;
    }
    resultsPanel = null;
    if (n.tagName === 'ul' || n.tagName === 'ol') {
      const special = stepsList(n) ?? statList(n);
      target.push(special ?? n);
      continue;
    }
    if (n.tagName === 'blockquote') {
      target.push(pullQuote(n));
      continue;
    }
    // markdown images are not used: media come from the media file
    if (n.tagName === 'p' && elements(n.children).length && elements(n.children).every((c) => isEl(c, 'img'))) continue;
    target.push(n);
    if (!inFaq && n.tagName === 'p') { paras++; placeAfterParagraph(); }
  }
  flushMedia();

  const toHtml = (nodes: Node[]) =>
    nodes.map((n) => (n.type === 'raw' ? n.value ?? '' : hastToHtml(n as any))).join('\n');
  return { html: toHtml(main), faqHtml: toHtml(faqNodes), faq, headings };
}
