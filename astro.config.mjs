import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { site } from './src/site.config.ts';

// Case studies not yet "Ready to publish" or "Live" (preview builds only) stay out of the sitemap.
const dir = './content/case-studies';
const drafts = existsSync(dir)
  ? readdirSync(dir)
      .filter((f) => f.endsWith('.md'))
      .filter((f) => !/^status: "(Ready to publish|Live)"$/m.test(readFileSync(`${dir}/${f}`, 'utf8')))
      .map((f) => `/work/${f.replace(/\.md$/, '')}`)
  : [];
const anyPublished = existsSync(dir) && readdirSync(dir).some((f) => f.endsWith('.md') && /^status: "(Ready to publish|Live)"$/m.test(readFileSync(`${dir}/${f}`, 'utf8')));

// Real last-modified dates, from Notion's last edit. A date that changes on every deploy gets ignored by Google.
const modified = Object.fromEntries(
  (existsSync(dir) ? readdirSync(dir) : [])
    .filter((f) => f.endsWith('.md'))
    .map((f) => [`/work/${f.replace(/\.md$/, '')}`, readFileSync(`${dir}/${f}`, 'utf8').match(/^updatedAt: "(\d{4}-\d{2}-\d{2})"$/m)?.[1]])
    .filter(([path, date]) => date && !drafts.includes(path)),
);
if (Object.keys(modified).length) modified['/work'] = Object.values(modified).sort().at(-1);

export default defineConfig({
  site: site.url,
  trailingSlash: 'never', // same rule as vercel.json: one address per page
  integrations: [
    sitemap({
      serialize: (item) => {
        const date = modified[new URL(item.url).pathname.replace(/\/$/, '')];
        return date ? { ...item, lastmod: date } : item;
      },
      filter: (page) => {
        const path = new URL(page).pathname.replace(/\/$/, '');
        return !drafts.includes(path) && (anyPublished || path !== '/work');
      },
    }),
  ],
  build: { inlineStylesheets: 'always' },
});
