// Open Graph image (1200x630) for each case study without a single hero image:
// title, client and the first key stat, in the site's type and cobalt.
import type { APIRoute } from 'astro';
import { Resvg } from '@resvg/resvg-js';
import { getCaseStudies, getMedia, clientParts, type CaseStudy } from '../../../lib/case-studies';
import { hero } from '../../../content/copy';
import { site, accents } from '../../../site.config';

export async function getStaticPaths() {
  const all = await getCaseStudies();
  return all.filter((cs) => getMedia(cs.data.slug).hero.length !== 1).map((cs) => ({ params: { slug: cs.data.slug }, props: { cs } }));
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, '&#39;').replace(/"/g, '&quot;');
function wrap(text: string, max: number) {
  const rows: string[] = [];
  let row = '';
  for (const w of text.split(/\s+/)) {
    if ((row + ' ' + w).trim().length > max && row) { rows.push(row.trim()); row = w; } else row += ' ' + w;
  }
  if (row.trim()) rows.push(row.trim());
  return rows;
}

export const GET: APIRoute = ({ props }) => {
  const { cs } = props as { cs: CaseStudy };
  const d = cs.data;
  const accent = accents[site.accent].light;
  const titleRows = wrap(d.title, 24).slice(0, 3);
  const tSize = titleRows.length > 2 ? 72 : 84;
  const stat = d.keyStats[0];
  const labelRows = stat ? wrap(stat.label, 26).slice(0, 3) : [];
  const client = clientParts(d.client).name;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#ffffff"/>
  <rect x="40" y="40" width="1120" height="550" rx="28" fill="#f2f4fe"/>
  <rect x="96" y="104" width="12" height="12" rx="2" fill="${accent}"/>
  <text x="122" y="116" font-family="Geist" font-weight="500" font-size="26" fill="#5c5c63">${esc(`Case study · ${client}`)}</text>
  ${titleRows.map((r, i) => `<text x="94" y="${210 + i * (tSize + 4)}" font-family="Geist" font-weight="500" font-size="${tSize}" letter-spacing="-3" fill="#0b0b0d">${esc(r)}</text>`).join('\n  ')}
  ${stat ? `
  <rect x="808" y="330" width="296" height="206" rx="20" fill="#ffffff"/>
  <text x="836" y="410" font-family="Geist" font-weight="500" font-size="${stat.value.length > 7 ? 52 : 64}" letter-spacing="-2" fill="${accent}">${esc(stat.value)}</text>
  ${labelRows.map((r, i) => `<text x="836" y="${452 + i * 28}" font-family="Geist" font-weight="400" font-size="21" fill="#5c5c63">${esc(r)}</text>`).join('\n  ')}` : ''}
  <text x="96" y="530" font-family="Geist" font-weight="500" font-size="30" letter-spacing="-0.6" fill="#0b0b0d">${esc(hero.name)}<tspan fill="${accent}">.</tspan></text>
</svg>`;

  const png = new Resvg(svg, {
    font: { fontFiles: ['scripts/fonts/Geist-Medium.ttf', 'scripts/fonts/Geist-Regular.ttf'], loadSystemFonts: false, defaultFontFamily: 'Geist' },
    fitTo: { mode: 'width', value: 1200 },
  }).render().asPng();
  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
};
