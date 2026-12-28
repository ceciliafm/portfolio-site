// /llms.txt: a plain-text summary of the site for AI assistants and answer engines.
// Generated from src/content/copy.ts at build time, so it always matches the page.
import type { APIRoute } from 'astro';
import { seo, hero, about, work, stats, testimonials, myPath, building, contact, contactLinks, workedAcross } from '../content/copy';
import { site } from '../site.config';
import { getCaseStudies, isPublished, renderBody } from '../lib/case-studies';
import { getHomeCards } from '../lib/home-cards';

export const GET: APIRoute = async () => {
  // Only Ready/Live case studies are listed, even in preview builds.
  const cases = (await getCaseStudies()).filter(isPublished);
  const cards = await getHomeCards();
  const lines = [
    `# ${hero.name}`,
    '',
    `> ${seo.description}`,
    '',
    hero.line,
    '',
    `Focus: ${hero.tags.join(', ')}.`,
    ...(site.sections.workedAcross ? [`${workedAcross.label} ${workedAcross.items.join(', ')}. ${workedAcross.languages}`] : []),
    '',
    `## ${about.heading}`,
    about.sub,
    ...about.cards.map((c) => `- ${c.title}: ${c.body}`),
    '',
    `## ${work.eyebrow}`,
    ...cards.map((c) => `- ${c.title} (${c.eyebrow}, ${c.years}): ${c.body}`),
    '',
    ...(cases.length
      ? [
          '## Case studies',
          `All case studies: ${new URL('/work', site.url).href}`,
          '',
          ...cases.flatMap((c) => [
            `### [${c.data.title}](${new URL(`/work/${c.data.slug}`, site.url).href})`,
            [c.data.client, c.data.years].filter(Boolean).join(', '),
            c.data.tldr,
            '',
            ...renderBody(c.body ?? '').faq.flatMap((f) => [`Q: ${f.question}`, `A: ${f.answer}`, '']),
          ]),
        ]
      : []),
    '## Results',
    ...stats.items.map((s) => `- ${s.value} ${s.label}`),
    '',
    `## ${testimonials.eyebrow}`,
    ...testimonials.items.map((t) => `- "${t.quote}" (${t.name}, ${t.role})`),
    ...(site.sections.myPath
      ? ['', `## ${myPath.eyebrow}`, myPath.sub, ...myPath.rows.map((r) => `- ${r.title}, ${r.company}, ${r.dates}`)]
      : []),
    ...(site.sections.whatImBuilding
      ? ['', `## ${building.heading}`, building.sub, `- [${building.linkLabel}](${building.linkUrl}): ${building.item}`]
      : []),
    '',
    `## ${contact.heading}`,
    ...contact.lines,
    `- [Email](mailto:${contactLinks.email}): ${contactLinks.email}`,
    `- [LinkedIn](${contactLinks.linkedinUrl}): ${contactLinks.linkedinLabel}`,
    `- [Website](${site.url}): the full one-page portfolio`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
