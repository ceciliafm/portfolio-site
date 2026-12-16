// Open Graph image (1200x630) for each case study without a single hero image:
// title, client and (optionally) the key stats as small pills, in the site's type and cobalt.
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
  // Fit the whole title: pick the largest size whose wrapped rows fit the panel (Geist averages ~0.5em per character).
  const usable = 1000;
  let tSize = 84;
  let titleRows = wrap(d.title, Math.floor(usable / (tSize * 0.5)));
  for (const size of [84, 76, 68, 62, 56]) {
    tSize = size;
    titleRows = wrap(d.title, Math.floor(usable / (size * 0.5)));
    if (titleRows.length <= 3) break;
  }
  const lineH = Math.round(tSize * 1.06);
  const client = clientParts(d.client).name;
  const variant = (process.env.OG_VARIANT ?? 'pills') as 'none' | 'pills';

  // Key stats as small white pills with cobalt numbers, right-aligned on the name line.
  let pills = '';
  if (variant === 'pills' && d.keyStats.length) {
    const fs = 22, padX = 18, h = 44, gap = 10;
    const widths = d.keyStats.map((k) => Math.round(k.value.length * fs * 0.56 + padX * 2));
    let x = 1104 - widths.reduce((a, b) => a + b, 0) - gap * (widths.length - 1);
    pills = d.keyStats
      .map((k, i) => {
        const w = widths[i];
        const out = `<rect x="${x}" y="${520 - 30}" width="${w}" height="${h}" rx="${h / 2}" fill="#ffffff"/><text x="${x + w / 2}" y="${520}" text-anchor="middle" font-family="Geist" font-weight="500" font-size="${fs}" fill="${accent}">${esc(k.value)}</text>`;
        x += w + gap;
        return out;
      })
      .join('\n  ');
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#ffffff"/>
  <rect x="40" y="40" width="1120" height="550" rx="28" fill="#f2f4fe"/>
  <rect x="96" y="104" width="12" height="12" rx="2" fill="${accent}"/>
  <text x="122" y="116" font-family="Geist" font-weight="500" font-size="26" fill="#5c5c63">${esc(`Case study · ${client}`)}</text>
  ${titleRows.map((r, i) => `<text x="94" y="${200 + tSize * 0.1 + i * lineH}" font-family="Geist" font-weight="500" font-size="${tSize}" letter-spacing="${-tSize * 0.035}" fill="#0b0b0d">${esc(r)}</text>`).join('\n  ')}
  ${pills}
  <text x="96" y="530" font-family="Geist" font-weight="500" font-size="30" letter-spacing="-0.6" fill="#0b0b0d">${esc(hero.name)}<tspan fill="${accent}">.</tspan></text>
</svg>`;

  const png = new Resvg(svg, {
    font: { fontFiles: ['scripts/fonts/Geist-Medium.ttf', 'scripts/fonts/Geist-Regular.ttf'], loadSystemFonts: false, defaultFontFamily: 'Geist' },
    fitTo: { mode: 'width', value: 1200 },
  }).render().asPng();
  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
};
