# cecilia-moores.xyz: rules for Claude

Astro 7 static site on Vercel. Read README.md for how everything works.

## Standing rules (Cecilia)

- **Homepage text comes only from the Notion page "Homepage copy — CMS"** (id 42f5e114af18811486c0ece85126ca17). Read it before any homepage copy change. Never write homepage copy from memory or from old briefs or exports (final-copy.md and similar are superseded).
- **Case study pages and homepage work cards come only from the Notion database "Case studies — CMS"** (collection://4365e114-af18-81a2-a745-000b90e6157e), used exactly as written. Cards use [Homepage] Card title, [Homepage] Card summary and [Homepage] Card tags.
- **Media comes only from `~/Desktop/Portfolio website assets/`, never from Notion.** Case study media sits in `case-studies/<slug>/` there, placed as that folder's README says (via `content/case-studies/<slug>.media.json` and `npm run media -- <slug>`).
- **Never name clients on the homepage** (testimonial credits excepted).
- **Sections marked 🟡 on the Notion homepage page are not approved.** Don't change the live site for those unless Cecilia asks.
- **Homepage "Selected Work" cards** come from the row's [Homepage] Card title, [Homepage] Card summary, [Homepage] Card tags (first tag = eyebrow) and Years (`content/home-cards.json`, written by `npm run sync`). Never hand-write card copy. Cards whose row has no [Homepage] Card title keep their current copy (from the Homepage copy page) until it is filled.
- **Testimonials:** any quote block ending "— Name, Title, Company" renders as the Testimonial component (`src/lib/testimonial.ts`), on the homepage and in case studies.
- **Never invent** numbers, clients or quotes. Don't write, expand or reword copy. Empty field = hide the block.
- **Brand system** (Design System artifact "Cecilia Moores") is the source of truth for colour, type, spacing and components; new components are built from its tokens and added to it.
- **Voice:** plain, full sentences, no emoji, no dashes for drama.
- **Publishing:** production builds only Ready to publish / Live rows. Work on a branch for a Vercel preview; show Cecilia before changes reach main. Never touch DNS unless she asks.
