# TODO — open items for v1

No copy is missing from final-copy.md, so the page shows no `[TODO]` placeholders.

## Decided (8 Dec)

- [x] Tide retainer tile: it is the Tide retainer, and it stays at **+90%** as in final-copy.md.
- [x] Samuel Doualle's credit: spelled out as "Founder, Frontline Growth".
- [x] 250+ OOH tile: parked, stays off (`showOohStat: false`).
- [x] Headings "My path" and "What I'm building": approved.
- [x] Positioning: keep the final-copy.md positioning (brand, product marketing and go-to-market) for now.
- [x] Optional sections A (Worked across) and B (My path): on.
- [x] Accent: Cobalt. Nav is light cobalt tinted glass; tags are cobalt text on 8% cobalt (5.2:1, AA).
- [x] Guardia section (C): on. The fintech/crypto marketing compliance check is still to come.
- [x] Worked across: Fintech, B2B, AI, DTC, Health & wellness, Lifestyle, US, Canada, EU, UK, Latam ("services" dropped).
- [x] My path: Brand Operations (Contract) row removed.

## Waiting on Cecilia

- [ ] **UI labels added by the build** (not in final-copy.md): nav links "About", "Work", "Testimonials", "Contact"; footer "© 2026 Cecilia Moores" and "Back to top". Change them in the components if you prefer other words.
- [ ] **Imagery:** v1 is text only. No headshot, logos or work images exist in the project files. `og.png` and the "CM" favicon are generated from the copy.

## Access, login or money

- [x] Claude GitHub App has access; code is on `ceciliafm/portfolio-site` and Vercel deploys every push to main.
- [ ] **Repo visibility:** the repo is public; switch to private in GitHub Settings if you want.
- [ ] **Domain:** connect cecilia-moores.xyz in Vercel and update DNS at the registrar (DEPLOY.md). DNS has not been touched.
- [ ] **Plausible:** create the site in Plausible (paid after the trial), then set `plausibleDomain` in `src/site.config.ts`.
- [ ] **Search Console:** once the domain is live, verify it and submit `https://cecilia-moores.xyz/sitemap-index.xml`.

## After launch

- [ ] Re-run Lighthouse on the live URL (local mobile run on 7 Dec: Performance 100, Accessibility 100, Best Practices 100, SEO 100).
- [ ] Check the OG preview with LinkedIn Post Inspector.
