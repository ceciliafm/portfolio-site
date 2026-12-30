/**
 * Homepage "Selected Work" cards.
 * Each card in src/content/copy.ts names a Notion row by `slug`. When that row has a
 * [Homepage] Card title, the card uses the row's [Homepage] Card title, [Homepage] Card summary, [Homepage] Card tags (the first
 * tag is the eyebrow, the rest are pills) and Years, from content/home-cards.json
 * (written by `npm run sync`, for every row whatever its status). Cards whose row has
 * no [Homepage] Card title yet keep the copy in copy.ts.
 * The card links to /work/<slug> only when that case study page is built.
 */
import cards from '../../content/home-cards.json';
import { work } from '../content/copy';
import { getCaseStudies } from './case-studies';

type CmsCard = { title: string; summary: string; tags: string[]; years: string };
export type HomeCard = { slug: string; title: string; body: string; eyebrow: string; years: string; tags: string[]; href?: string };

export async function getHomeCards(): Promise<HomeCard[]> {
  const built = new Map((await getCaseStudies()).map((c) => [c.data.slug, c]));
  const cms = cards as Record<string, CmsCard>;
  return work.items.map((w) => {
    const c = cms[w.slug];
    const href = built.has(w.slug) ? `/work/${w.slug}` : undefined;
    if (c?.title) {
      return { slug: w.slug, title: c.title, body: c.summary, eyebrow: c.tags[0] ?? '', years: c.years, tags: c.tags.slice(1), href };
    }
    const cs = built.get(w.slug);
    return { slug: w.slug, title: w.title, body: w.body, eyebrow: w.category, years: w.years, tags: cs ? cs.data.tags : w.tags, href };
  });
}
