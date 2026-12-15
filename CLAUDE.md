# cecilia-moores.xyz: rules for Claude

Astro 7 static site on Vercel. Read README.md for how everything works.

## Standing rules (Cecilia)

- **Words come from Notion, media come from the assets folder.** Case study and homepage card copy comes only from the Notion database "Case studies — CMS" (collection://4365e114-af18-81a2-a745-000b90e6157e), used exactly as written. Images and videos come only from `~/Desktop/Portfolio website assets/case-studies/<slug>/`, placed as that folder's README says (via `content/case-studies/<slug>.media.json` and `npm run media -- <slug>`). Never pull media from Notion.
- **Homepage "Selected Work" cards** come from the row's Card title, Card summary, Card tags (first tag = eyebrow) and Years (`content/home-cards.json`, written by `npm run sync`). Never hand-write card copy. Cards whose row has no Card title keep their current copy until it is filled. The homepage must not name the client.
- **Testimonials:** any quote block ending "— Name, Title, Company" renders as the Testimonial component (`src/lib/testimonial.ts`), on the homepage and in case studies.
- **Never invent** numbers, clients or quotes. Don't write, expand or reword copy. Empty field = hide the block.
- **Brand system** (Design System artifact "Cecilia Moores") is the source of truth for colour, type, spacing and components; new components are built from its tokens and added to it.
- **Voice:** plain, full sentences, no emoji, no dashes for drama.
- **Publishing:** production builds only Ready to publish / Live rows. Work on a branch for a Vercel preview; show Cecilia before changes reach main. Never touch DNS unless she asks.
