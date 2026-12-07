# TODO — open items for v1

No copy was missing from final-copy.md, so the page shows no `[TODO]` placeholders. These are the decisions and gaps that need Cecilia.

## Copy and claims to confirm

- [ ] **+92% stat tile.** final-copy.md says "+90% client account growth, from one market to three". This tile describes the UK fintech retainer going from one market to three, so the +92% override was applied. Confirm it is the right tile, and update the Notion copy page to match.
- [ ] **"FG" in Samuel Doualle's credit** ("Founder, FG"). Kept verbatim. It probably stands for Frontline Growth; decide whether to spell it out.
- [ ] **Optional 250+ OOH tile** ("250+ OOH artworks for Tide UK (2022–2025)"). Built but off (`showOohStat`). The six existing tiles fill the grid exactly, and this is the only stat that names a company while the case studies name none. With it on, it becomes a full-width seventh tile.
- [ ] **Section headings not in the copy.** "My path" and "What I'm building" are used as visible headings because the copy gives only their subheads. "More proof" is a screen-reader-only heading (the stat tiles have no visible heading). Confirm or supply wording.
- [ ] **UI labels added by the build** (not in final-copy.md): nav links "About", "Work", "Testimonials", "Contact"; footer "© 2026 Cecilia Moores" and "Back to top"; the accessible label "Focus areas" for the hero tags. Change them in the components if you prefer other words.
- [ ] **Positioning check.** The brief describes you as a brand and marketing operations lead (brand systems, creative QA, Notion + AI workflows; fractional, contract or project work). final-copy.md positions you as brand, product marketing and go-to-market, and the contact line says "Open to in-house marketing roles and select fractional engagements". The site uses final-copy.md verbatim. Decide if that is the positioning you want live.

## Optional sections (decide tonight)

- [ ] A. Worked across: **on**.
- [ ] B. My path: **on**.
- [ ] C. What I'm building (Guardia): **off** until the Guardia site copy is revised and the fintech/crypto marketing compliance check is done. About card 4 already mentions the platform; that line was approved as is on 7 Dec.

## Design

- [ ] Pick the accent: Cobalt (default) or Magenta. See README.
- [ ] No photo, logos or work imagery exist in the project files. v1 is text only by design. If you want a headshot later, it would sit in the About header.
- [ ] Social preview `public/og.png` and the "CM" favicon are generated from the copy (text only). Replace them if you have a brand mark.

## Needs your login or money

- [ ] **Vercel:** import the GitHub repo or run `vercel` once (no Vercel login was available here, so no preview deploy was made). See DEPLOY.md.
- [ ] **Domain:** connect cecilia-moores.xyz in Vercel and update DNS at the registrar. See DEPLOY.md. DNS was not touched.
- [ ] **Plausible:** create the site in Plausible (paid after the trial), then set `plausibleDomain` in `src/site.config.ts`.
- [ ] **Search Console:** once the domain is live, verify it and submit `https://cecilia-moores.xyz/sitemap-index.xml`.

## After launch

- [ ] Re-run Lighthouse on the live URL (local mobile run on 7 Dec: Performance 100, Accessibility 100, Best Practices 100, SEO 100).
- [ ] Check the OG preview with LinkedIn Post Inspector.
