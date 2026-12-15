/**
 * Case study helpers: which entries build, related entries, and the body
 * renderer that turns plain markdown into the template's blocks.
 *
 * Markdown conventions (all optional, all written in Notion as normal text):
 * - "## FAQ" section: paragraphs that start with a bold question become an accordion.
 * - A list where every item starts with inline code (`T1` Title card) becomes the
 *   numbered step / process component (rounded chips with short codes).
 * - A list where every item is "value | label" becomes stat tiles.
 * - A quote block becomes a pull quote.
 * - Images in the body become figures; two or more portrait images in a row
 *   become a row of 9:16 phone frames. The caption is also the alt text.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { markdownToHast, hastToHtml } from 'satteri';

export type CaseStudy = CollectionEntry<'caseStudies'>;
export type CaseImage = NonNullable<CaseStudy['data']['heroImage']>;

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

/** One wide figure per landscape image; consecutive portrait images share a row of phone frames. */
export function mediaHtml(images: CaseImage[]): string {
  const out: string[] = [];
  let phones: CaseImage[] = [];
  const flush = () => {
    if (!phones.length) return;
    if (phones.length === 1) out.push(figureHtml(phones[0], 'cs-figure cs-figure-single-phone'));
    else
      out.push(
        `<div class="cs-phones" data-items="${Math.min(phones.length, 3)}">${phones
          .map((p) => figureHtml(p, 'cs-phone', '(min-width: 760px) 300px, 45vw'))
          .join('')}</div>`,
      );
    phones = [];
  };
  for (const img of images) {
    if (isPortrait(img)) phones.push(img);
    else {
      flush();
      out.push(figureHtml(img, 'cs-figure'));
    }
  }
  flush();
  return out.join('\n');
}

function figureHtml(img: CaseImage, cls: string, sizes = '(min-width: 1100px) 1040px, 92vw') {
  const cap = img.alt ? `<figcaption>${esc(img.alt)}</figcaption>` : '';
  return `<figure class="${cls} reveal">${pictureHtml(img, sizes)}${cap}</figure>`;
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

function pullQuote(bq: Node): Node {
  return el('figure', { className: ['cs-pullquote', 'reveal'] }, [el('blockquote', {}, elements(bq.children))]);
}

/** The images of a paragraph that holds only images, else null. */
function imagesOf(p: Node, known: Map<string, CaseImage>): CaseImage[] | null {
  const kids = (p.children ?? []).filter((n) => !(n.type === 'text' && !n.value?.trim()));
  if (!kids.length || !kids.every((n) => isEl(n, 'img'))) return null;
  return kids.map((n) => {
    const src = String(n.properties?.src ?? '');
    return known.get(src) ?? { src, alt: String(n.properties?.alt ?? ''), width: 1600, height: 900 };
  });
}

export interface RenderedBody {
  html: string;
  faqHtml: string;
  faq: { question: string; answer: string }[];
  headings: { id: string; text: string }[];
}

/** Renders the markdown body. The FAQ section is returned separately so it sits after the media blocks. */
export function renderBody(markdown: string, knownImages: CaseImage[] = []): RenderedBody {
  const tree = markdownToHast(markdown) as unknown as Node;
  const known = new Map(knownImages.map((i) => [i.src, i]));
  const main: Node[] = [];
  const faqNodes: Node[] = [];
  const faq: RenderedBody['faq'] = [];
  const headings: RenderedBody['headings'] = [];
  let inFaq = false;
  // consecutive image-only paragraphs are laid out together (e.g. a row of phone frames)
  let pending: CaseImage[] = [];
  const flushImages = () => {
    if (pending.length) (inFaq ? faqNodes : main).push({ type: 'raw', value: mediaHtml(pending) } as Node);
    pending = [];
  };

  for (const n of tree.children ?? []) {
    if (n.type !== 'element') continue;
    if (n.tagName === 'p') {
      const imgs = imagesOf(n, known);
      if (imgs) {
        pending.push(...imgs);
        continue;
      }
    }
    flushImages();
    const target = inFaq ? faqNodes : main;

    if (n.tagName === 'h1') n.tagName = 'h2'; // the page has one H1: the title
    if (n.tagName === 'h2') {
      const text = textOf(n).trim();
      inFaq = /^faq$|^frequently asked questions$/i.test(text);
      if (inFaq) continue; // the FAQ block renders its own heading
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

    if (n.tagName === 'ul' || n.tagName === 'ol') {
      const special = stepsList(n) ?? statList(n);
      target.push(special ?? n);
      continue;
    }
    if (n.tagName === 'blockquote') {
      target.push(pullQuote(n));
      continue;
    }
    target.push(n);
  }
  flushImages();

  const toHtml = (nodes: Node[]) =>
    nodes.map((n) => (n.type === 'raw' ? n.value ?? '' : hastToHtml(n as any))).join('\n');
  return { html: toHtml(main), faqHtml: toHtml(faqNodes), faq, headings };
}
