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

export default defineConfig({
  site: site.url,
  integrations: [
    sitemap({
      lastmod: new Date(),
      filter: (page) => {
        const path = new URL(page).pathname.replace(/\/$/, '');
        return !path.startsWith('/work/tag/') && !drafts.includes(path) && (anyPublished || path !== '/work');
      },
    }),
  ],
  build: { inlineStylesheets: 'always' },
});
