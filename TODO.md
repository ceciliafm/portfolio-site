# TODO — open items for v1

No copy is missing from final-copy.md, so the page shows no `[TODO]` placeholders.

## Decided (8 Dec)

- [x] Tide retainer tile: it is the Tide retainer, and it stays at **+90%** as in final-copy.md.
- [x] Samuel Doualle's credit: spelled out as "Founder, Frontline Growth".
- [x] 250+ OOH tile: parked, stays off (`showOohStat: false`).
- [x] Headings "My path" and "What I'm building": approved.
- [x] Positioning: keep the final-copy.md positioning (brand, product marketing and go-to-market) for now.
- [x] Optional sections A (Worked across) and B (My path): on.

## Waiting on Cecilia

- [ ] **Accent colour:** Cobalt (current default) or Magenta. Screenshots of both are in the project files (`portfolio-v1/accent-cobalt.png`, `portfolio-v1/accent-magenta.png`).
- [ ] **Guardia section (C):** off in the shipped config. Screenshot with it on: `portfolio-v1/guardia-section-on.png`. Still pending the Guardia site copy revision and the fintech/crypto marketing compliance check.
- [ ] **UI labels added by the build** (not in final-copy.md): nav links "About", "Work", "Testimonials", "Contact"; footer "© 2026 Cecilia Moores" and "Back to top". Change them in the components if you prefer other words.
- [ ] **Imagery:** v1 is text only. No headshot, logos or work images exist in the project files. `og.png` and the "CM" favicon are generated from the copy.

## Access, login or money

- [ ] **Claude GitHub App on `ceciliafm/portfolio-site`:** needed so Claude can push. See DEPLOY.md, step 0.
- [ ] **Vercel:** import `ceciliafm/portfolio-site` at vercel.com/new once the code is pushed.
- [ ] **Domain:** connect cecilia-moores.xyz in Vercel and update DNS at the registrar (DEPLOY.md). DNS has not been touched.
- [ ] **Plausible:** create the site in Plausible (paid after the trial), then set `plausibleDomain` in `src/site.config.ts`.
- [ ] **Search Console:** once the domain is live, verify it and submit `https://cecilia-moores.xyz/sitemap-index.xml`.

## After launch

- [ ] Re-run Lighthouse on the live URL (local mobile run on 7 Dec: Performance 100, Accessibility 100, Best Practices 100, SEO 100).
- [ ] Check the OG preview with LinkedIn Post Inspector.
