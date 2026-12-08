// Generates public/og.png (1200x630), public/favicon.svg, favicon-32.png and apple-touch-icon.png.
// Run with `npm run og` after changing the hero copy or the accent colour.
import { Resvg } from '@resvg/resvg-js';
import { writeFileSync } from 'node:fs';
import { hero } from '../src/content/copy.ts';
import { site, accents } from '../src/site.config.ts';

const accent = accents[site.accent].light;
const fontFiles = ['scripts/fonts/Geist-Medium.ttf', 'scripts/fonts/Geist-Regular.ttf'];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, '&#39;');

// Wrap the hero line at ~52 characters per row.
const words = hero.line.split(' ');
const rows = [];
let row = '';
for (const w of words) {
  if ((row + ' ' + w).trim().length > 52) { rows.push(row.trim()); row = w; } else row += ' ' + w;
}
rows.push(row.trim());

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="g" cx="0.88" cy="0.1" r="0.6"><stop offset="0" stop-color="${accent}" stop-opacity="0.16"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#ffffff"/>
  <rect width="1200" height="630" fill="url(#g)"/>
  <text x="80" y="250" font-family="Geist" font-weight="500" font-size="112" letter-spacing="-5" fill="#0b0b0d">${esc(hero.name)}<tspan fill="${accent}">.</tspan></text>
  ${rows.map((r, i) => `<text x="80" y="${340 + i * 48}" font-family="Geist" font-weight="400" font-size="38" letter-spacing="-0.8" fill="#3f3f46">${esc(r)}</text>`).join('\n  ')}
  <line x1="80" y1="520" x2="1120" y2="520" stroke="#e6e6e9" stroke-width="2"/>
  <circle cx="88" cy="562" r="8" fill="${accent}"/>
  <text x="108" y="571" font-family="Geist" font-weight="500" font-size="26" fill="#0b0b0d">${esc(hero.tags.join('  ·  '))}</text>
</svg>`;

const render = (svg, width) =>
  new Resvg(svg, { font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Geist' }, fitTo: { mode: 'width', value: width } }).render().asPng();

writeFileSync('public/og.png', render(og, 1200));

const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${accent}"/><text x="28" y="42" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-weight="500" font-size="27" letter-spacing="-1.2" fill="#ffffff">CM</text><rect x="49" y="37" width="5" height="5" rx="1" fill="#e6ebff"/></svg>`;
writeFileSync('public/favicon.svg', icon);
writeFileSync('public/favicon-32.png', render(icon, 32));
writeFileSync('public/apple-touch-icon.png', render(icon, 180));
console.log('Wrote og.png, favicon.svg, favicon-32.png, apple-touch-icon.png');
