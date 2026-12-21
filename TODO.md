# TODO — open items for v1

> Superseded copy source: from 15 Dec, homepage text comes only from the Notion page "Homepage copy — CMS" (see CLAUDE.md). References to final-copy.md below are historical.

## Decided (8 Dec)

- [x] Tide retainer tile: it is the Tide retainer, and it stays at **+90%** as in final-copy.md.
- [x] Samuel Doualle's credit: "Founder, FG", as in Notion (21 Dec; was spelled out on 8 Dec).
- [x] 250+ OOH tile: parked, stays off (`showOohStat: false`).
- [x] Headings "My path" and "What I'm building": approved.
- [x] Positioning: keep the final-copy.md positioning (brand, product marketing and go-to-market) for now.
- [x] Optional sections A (Worked across) and B (My path): on.
- [x] Accent: Cobalt. Nav is light cobalt tinted glass; tags are cobalt text on 8% cobalt (5.2:1, AA).
- [x] Guardia section (C): on. The fintech/crypto marketing compliance check is still to come.
- [x] Worked across: Fintech, AI, DTC, Health & wellness, B2B services, as in Notion (21 Dec).
- [x] My path: Brand Operations (Contract) row back, as in Notion (21 Dec).

## Waiting on Cecilia

- [ ] **UI labels added by the build** (not in final-copy.md): nav links "About", "Work", "Testimonials", "Contact"; footer "© 2026 Cecilia Moores" and "Back to top". Change them in the components if you prefer other words.
- [ ] **Imagery:** v1 is text only. No headshot, logos or work images exist in the project files. `og.png` and the "CM" favicon are generated from the copy.

## Access, login or money

- [x] Claude GitHub App has access; code is on `ceciliafm/portfolio-site` and Vercel deploys every push to main.
- [ ] **Repo visibility:** the repo is public; switch to private in GitHub Settings if you want.
- [ ] **Domain:** connect cecilia-moores.xyz in Vercel and update DNS at the registrar (DEPLOY.md). DNS has not been touched.
- [ ] **Plausible:** create the site in Plausible (paid after the trial), then set `plausibleDomain` in `src/site.config.ts`.
- [ ] **Search Console:** once the domain is live, verify it and submit `https://cecilia-moores.xyz/sitemap-index.xml`.

## SEO and answer engines (done 8 Dec)

- [x] Structured data: WebSite, ProfilePage and Person (skills, languages, Lisbon, LinkedIn), built from the copy file.
- [x] `/llms.txt`: plain-text summary of the page for AI assistants, generated from the copy file.
- [x] Sitemap with last-modified date; robots.txt allows all crawlers and points to the sitemap and llms.txt.

## SEO next steps (need your login, about 10 minutes)

- [ ] Google Search Console: add the domain property, verify with the TXT record it gives you (Namecheap, Advanced DNS), submit `https://cecilia-moores.xyz/sitemap-index.xml`.
- [ ] Bing Webmaster Tools: import from Search Console (Bing also feeds ChatGPT search and Copilot).
- [ ] LinkedIn: put https://cecilia-moores.xyz in your profile's Website field and Contact info, so the two profiles reinforce each other.

## After launch

- [ ] Re-run Lighthouse on the live URL (local mobile run on 7 Dec: Performance 100, Accessibility 100, Best Practices 100, SEO 100).
- [ ] Check the OG preview with LinkedIn Post Inspector.

## Done 8 Dec (afternoon)
- Google Search Console: domain property cecilia-moores.xyz verified by DNS TXT record at Namecheap (keep that record). Sitemap submitted, read successfully.
- Bing Webmaster Tools: verified with the msvalidate.01 meta tag in Base.astro (keep it). Sitemap submitted.
- Ask AI row in Contact (ChatGPT, Claude, Perplexity, Google AI Mode, Grok). Prompt and label live in copy.ts (askAi). Label wording is a suggestion.
