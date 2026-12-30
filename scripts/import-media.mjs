// Copy a case study's images and videos from the local assets folder into the site.
//
//   npm run media -- <slug>
//   npm run media -- <slug> --from="/path/to/Portfolio website assets"
//
// MEDIA RULE: words come from Notion; images and videos come only from
// ~/Desktop/Portfolio website assets/case-studies/<slug>/, placed as that folder's
// README says. The placement lives in content/case-studies/<slug>.media.json
// (hero, media per "## Section" heading, and a gallery shown after the body). Nothing is ever pulled from Notion.
//
// Images get WebP and AVIF copies (480/960/1600/2400px). Videos are re-encoded for
// the web (H.264, 720px wide, about 1-3 MB each) with a WebP poster. Needs ffmpeg
// (on a Mac: brew install ffmpeg).
import { mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { join, basename, extname } from 'node:path';
import { homedir } from 'node:os';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';

const slug = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!slug) { console.error('Usage: npm run media -- <slug>'); process.exit(1); }
const fromArg = process.argv.find((a) => a.startsWith('--from='));
const root = fromArg ? fromArg.slice(7).replace(/^"|"$/g, '') : join(homedir(), 'Desktop', 'Portfolio website assets');
const srcDir = join(root, 'case-studies', slug);
const manifestPath = `content/case-studies/${slug}.media.json`;
if (!existsSync(srcDir)) { console.error(`No assets folder: ${srcDir}`); process.exit(1); }
if (!existsSync(manifestPath)) { console.error(`No ${manifestPath}. Write it from the folder's README first.`); process.exit(1); }

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const outDir = join('public', 'case-studies', slug);
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
const WIDTHS = [480, 960, 1600, 2400];
const web = (f) => basename(f, extname(f)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function image(item) {
  const file = join(srcDir, item.file);
  const name = web(item.file);
  const meta = await sharp(file).metadata();
  const widths = WIDTHS.filter((w) => w < meta.width).concat(Math.min(meta.width, 3000));
  for (const w of widths) {
    const img = sharp(file).resize({ width: w });
    await img.clone().webp({ quality: 80 }).toFile(join(outDir, `${name}-${w}.webp`));
    await img.clone().avif({ quality: 55 }).toFile(join(outDir, `${name}-${w}.avif`));
  }
  // fallback for browsers without AVIF/WebP: a JPEG at the largest web width
  const top = widths[widths.length - 1];
  await sharp(file).resize({ width: Math.min(top, 1600) }).jpeg({ quality: 82, mozjpeg: true }).toFile(join(outDir, `${name}.jpg`));
  const h = Math.round((meta.height * Math.min(top, 1600)) / meta.width);
  return { ...item, src: `/case-studies/${slug}/${name}.jpg`, width: Math.min(top, 1600), height: h, widths, alt: item.alt ?? item.caption ?? item.label ?? '' };
}

async function video(item) {
  const file = join(srcDir, item.file);
  const name = web(item.file);
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', file, '-vf', 'scale=720:-2', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27',
    '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '96k', join(outDir, `${name}.mp4`)]);
  const probe = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', join(outDir, `${name}.mp4`)]).toString().trim().split(',');
  let poster;
  if (item.poster) {
    await sharp(join(srcDir, item.poster)).resize({ width: 720 }).webp({ quality: 78 }).toFile(join(outDir, `${name}-poster.webp`));
    poster = `/case-studies/${slug}/${name}-poster.webp`;
  } else {
    // No poster file given: use the frame at posterAt seconds (default 1s), so a video that
    // does not autoplay still shows a picture before it is played.
    const png = join(outDir, `${name}-poster.png`);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(item.posterAt ?? 1), '-i', file, '-frames:v', '1', png]);
    await sharp(png).resize({ width: 720 }).webp({ quality: 78 }).toFile(join(outDir, `${name}-poster.webp`));
    rmSync(png);
    poster = `/case-studies/${slug}/${name}-poster.webp`;
  }
  return { ...item, type: 'video', src: `/case-studies/${slug}/${name}.mp4`, width: +probe[0], height: +probe[1], poster };
}

const isVideo = (f) => /\.(mp4|mov|webm|m4v)$/i.test(f);
const one = (item) => (isVideo(item.file) ? video(item) : image(item));

const out = { ...manifest, hero: [], sections: {}, gallery: [] };
const block = async (b) => (b.type === 'row' ? { ...b, items: await Promise.all(b.items.map(one)) } : { ...b, ...(await one(b)), type: b.type ?? 'figure' });
for (const h of manifest.hero ?? []) out.hero.push(await one(h));
for (const [section, blocks] of Object.entries(manifest.sections ?? {})) {
  out.sections[section] = [];
  for (const b of blocks) {
    if (b.type === 'row') out.sections[section].push({ ...b, items: await Promise.all(b.items.map(one)) });
    else out.sections[section].push({ ...b, ...(await one(b)), type: b.type ?? 'figure' });
  }
  console.log(`  ${section}: ${blocks.length} block(s)`);
}
for (const b of manifest.gallery ?? []) out.gallery.push(await block(b));
if (out.gallery.length) console.log(`  gallery: ${out.gallery.length} block(s)`);
writeFileSync(manifestPath, JSON.stringify(out, null, 2) + '\n');
console.log(`Media for ${slug} written to ${outDir}`);
