# Cecilia Moores — portfolio v1

A one-page static site built with [Astro](https://astro.build). No CMS, no framework JavaScript: one small vanilla script handles motion and the theme toggle. Deploys to Vercel as a static site.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # production build into dist/
npm run preview  # serve the production build
```

Node 22.23 or newer is required (Astro 7).

## Edit the copy

**Where the words come from (standing rules, 15 Dec):**

- Homepage text comes only from the Notion page **"Homepage copy — CMS"** (id `42f5e114af18811486c0ece85126ca17`). Edit it there first, then sync it into `src/content/copy.ts`. Never write homepage copy from memory or from old briefs or exports.
- Case study pages and homepage work cards come only from the Notion database **"Case studies — CMS"** (cards use [Homepage] Card title, [Homepage] Card summary and [Homepage] Card tags; see "Case studies" below).
- Media comes only from `~/Desktop/Portfolio website assets/`, never from Notion.
- The homepage never names clients (testimonial credits excepted).
- Sections marked 🟡 on the Notion homepage page are not approved: the live site doesn't change for those unless Cecilia asks.
- `final-copy.md` (the 7 Dec Notion export) and the older Framer copy are **superseded**. Don't use them.

On the site, the homepage words live in **one file: `src/content/copy.ts`**.

- Change the text between the quotes and save. The dev server updates instantly.
- Keep the quote style: text in `'single quotes'` must escape apostrophes as `\'`, or switch that line to `"double quotes"`.
- Lists (tags, cards, stat tiles, testimonials, career rows) are arrays. Add or remove an item by copying or deleting a `{ ... },` block.
- If a piece of copy is missing, write `[TODO]` in it so it is easy to find; see `TODO.md` for the current list.
- After changing the hero name, hero line or tags, run `npm run og` to regenerate the social preview image (`public/og.png`) and favicons.

Some lines carry a dated comment recording a decision of Cecilia's (for example the **9 brands** and **+90%** tiles). If the Notion page and a comment disagree, the Notion page wins; ask Cecilia before changing a decided line.

## Turn optional sections on or off

Open **`src/site.config.ts`** and flip the flags:

```ts
sections: {
  workedAcross: false,   // A. "Worked across" strip under the hero (off since 30 Dec)
  myPath: true,          // B. Career table, after Testimonials
  whatImBuilding: false, // C. Guardia, before Contact
},
showOohStat: false,      // extra tile: "250+ OOH artworks for Tide UK (2022–2025)"
```

Each section is its own component, so switching one off removes it cleanly and leaves the rest of the page unchanged. With `showOohStat: true`, the seventh tile spans the full width of the stats grid so the grid stays even.

## Accent colour: two options

The design follows the Parallel reference (editorial, near-monochrome, one accent) on a white background. The single accent is used sparingly: eyebrow dots, the full stop after the name and "Let's talk", card numbers, case-study categories, the quote rule, and focus rings. Set it in `src/site.config.ts` with `accent: 'cobalt'` or `accent: 'magenta'`, then run `npm run og`.

| Option | Light theme | Dark theme | Contrast on white | Why |
|---|---|---|---|---|
| **Cobalt** (default) | `#2B50F6` | `#7B8CFF` | 5.9 : 1 | Confident and trustworthy, reads well next to fintech clients, and stays calm beside the black type. |
| **Magenta** | `#C2187E` | `#FF6FBF` | 5.6 : 1 | Warmer and more distinctive, closer in energy to Parallel's orange, and signals creative direction. |

Both pass WCAG AA for text on white and on the dark background.

## Design system in brief

- **Type:** Geist (display, weight 500, tight tracking) for headings and Inter for body text, both self-hosted (SIL Open Font License, latin subset, about 77 KB in total). Parallel's own face, Rules, is not freely licensed. Body is 17px on mobile and 18px from 900px up, with a reading measure of about 68 characters.
- **Layout:** white background, near-black text, grey hairlines, 1200px content width, generous section spacing.
- **Surfaces:** 20px card radius, pill buttons and tags. Tempered glass (backdrop blur and saturate, translucent border, soft shadow) is used only on the sticky nav, the stat tiles and the testimonial cards, over a calm, faintly tinted wash. Browsers without `backdrop-filter`, and users who ask for reduced transparency, get a solid surface.
- **Motion:** sections fade and slide up 14px over 400ms as they enter the viewport, stat numbers count up once, cards lift slightly on hover, anchor links scroll smoothly, and the theme toggle uses the View Transitions API where supported. `prefers-reduced-motion` switches all of it off.
- **Dark mode:** follows the system setting; the moon/sun button in the nav overrides it and remembers the choice.

## Analytics

Vercel Web Analytics is on (`vercelAnalytics` in `src/site.config.ts`). It is free on the Hobby plan up to 50,000 page views a month and sets no cookies. See the numbers in the Vercel dashboard under portfolio-site, Analytics.

Plausible is an optional alternative. It loads only if you set `plausibleDomain` in `src/site.config.ts` (for example `'cecilia-moores.xyz'`). Plausible sets no cookies, so no cookie banner is needed.

## SEO

Title and description come from `seo` in `copy.ts`. The build also produces canonical and Open Graph/Twitter tags, `og.png` (1200×630), JSON-LD (`src/lib/schema.ts`), `robots.txt` and `sitemap-index.xml`. Every page has one address, without a trailing slash (`trailingSlash` in `vercel.json` and `astro.config.mjs`). Sitemap dates are the case studies' Notion last-edit dates. Tags on `/work` are filters (`/work#tag=<tag>`), not pages. The production URL is set once in `src/site.config.ts` (`url`).

## Project layout

```
src/content/copy.ts      all copy
src/site.config.ts       section flags, accent, analytics, site URL
src/components/          one file per section
src/styles/global.css    design tokens, glass, motion
src/scripts/motion.ts    reveal, count-up, theme toggle
scripts/make-og.mjs      regenerates og.png and favicons
```

See `DEPLOY.md` for Vercel and the domain, and `TODO.md` for open items.

## Case studies (/work)

Case studies are markdown files in **`content/case-studies/<slug>.md`**, synced from the Notion database **Case studies — CMS**. The site build reads only these files; no Notion key is used on Vercel.

### Re-sync from Notion

1. One-time: in Notion, create an internal integration (Settings, Connections, Develop or manage integrations), copy its secret, and share the "Case studies — CMS" database with it (database menu, Connections).
2. Run:

```bash
NOTION_TOKEN=secret_xxx npm run sync                            # rows with Status "Ready to publish" or "Live"
NOTION_TOKEN=secret_xxx npm run sync -- --status="Cecilia review" # also pull review rows, for a preview
```

3. Check the diff, commit, push. Vercel rebuilds.

What the sync does: writes one markdown file per row (frontmatter from the properties, the page body as markdown), drops the yellow "Review notes" callout and any toggles, writes the homepage card copy for every row to `content/home-cards.json`, and deletes files for rows that no longer qualify. The copy is never rewritten. `publishedAt` is the date a row was first synced and is kept on later syncs. **The sync never pulls images or videos from Notion.**

Production builds (`VERCEL_ENV=production`) only build rows whose status is Ready to publish or Live. Preview builds also build any other synced row, marked `noindex` and left out of the sitemap and `/llms.txt`.

### Writing in Notion: what the template does with it

| In the Notion page | On the site |
| --- | --- |
| Empty property (One-liner, TL;DR, Key stats, Role...) | That block is hidden |
| Key stats, one per line: `value \| label` | Stat tiles under the TL;DR (first 4) |
| `## FAQ`, then paragraphs that start with a **bold question** | Accordion, plus FAQPage structured data |
| A list where every item starts with inline code: `` `T1` Title card `` | Numbered step chips (the slot diagram) |
| A list where every item is `value \| label` | Stat tiles inside the body |
| A quote block | Pull quote |
| A quote block ending `— Name, Title, Company` | Testimonial (large quote, name, title and company, square marker) |
| Images, videos, "Hero image", "Images" | **Ignored.** Media come from the assets folder (below) |

### Media: only from the assets folder

Words come from Notion. Images and videos come only from **`~/Desktop/Portfolio website assets/case-studies/<slug>/`**, placed as that folder's README says.

1. Write `content/case-studies/<slug>.media.json` from the folder's README: `hero` (one image, or three 9:16 frames with captions) and `sections`, keyed by the `## Section` heading each block goes under. A block is a `figure` (one image or video) or a `row` of 2 to 4 tall 9:16 frames with one caption. Captions come from the README and are also the alt text.
2. Run `npm run media -- <slug>` (needs ffmpeg: `brew install ffmpeg`). It copies the listed files into `public/case-studies/<slug>/`, makes WebP and AVIF sizes of every image, re-encodes every video for the web (720px wide, H.264, about 1 to 3 MB) with a WebP poster, and records sizes in the media file.
3. Commit and push.

Media blocks sit at the end of their section. Videos are muted, loop, play while on screen and have controls; with reduced motion they never autoplay. Without hero media the hero is the typographic cobalt-tint panel with the square motif. Unless there is a single hero image, the share image is generated (`/og/work/<slug>.png`: title, client, first key stat).

### Homepage cards

Each "Selected Work" item in `src/content/copy.ts` names a Notion row by `slug`. When that row has a **[Homepage] Card title**, the card uses the row's [Homepage] Card title, [Homepage] Card summary, [Homepage] Card tags (first tag = eyebrow, the rest are pills) and Years, read from `content/home-cards.json`, which `npm run sync` writes for every row whatever its status. Cards whose row has no [Homepage] Card title yet keep the copy in copy.ts. A card links to its case study only when that page is built (Ready to publish or Live in production).
