# Deploy

The site is a static Astro build. Vercel detects Astro automatically; `vercel.json` pins the build command (`npm run build`) and output (`dist`) and adds caching and security headers.

## 0. Push to GitHub (one-time, needs your GitHub login)

The repo could not be created from the build session (it can only reach repositories that already exist), so the code arrives as `portfolio.zip` with its git history included. On your Mac:

```bash
unzip portfolio.zip -d ~/Sites && cd ~/Sites/portfolio
npm install
gh repo create portfolio --private --source=. --remote=origin --push
```

Without the GitHub CLI: create an empty **private** repo named `portfolio` at https://github.com/new (no README), then run
`git remote add origin https://github.com/ceciliafm/portfolio.git && git push -u origin main`.

## 1. Preview deployment (needs your Vercel login)

Pick one:

**A. From GitHub (recommended, gives a preview for every push)**
1. Go to https://vercel.com/new and choose **Import Git Repository**.
2. Select `ceciliafm/portfolio` (grant the Vercel GitHub app access to it if asked).
3. Leave the defaults (Framework: Astro, Build: `npm run build`, Output: `dist`) and click **Deploy**.
4. Every push to a branch now gets a preview URL; pushes to `main` go to production.

**B. From your computer with the CLI**
```bash
npm i -g vercel
vercel login
cd portfolio
vercel          # preview deployment
vercel --prod   # production, when you're happy
```

Node version: Vercel's default (Node 26 LTS, or 24/22) all satisfy Astro 7's requirement of Node 22.23+.

## 2. Connect cecilia-moores.xyz (DNS not touched yet)

1. In the Vercel project: **Settings → Domains → Add**, enter `cecilia-moores.xyz`, then add `www.cecilia-moores.xyz` and set it to redirect to the apex (or the other way round if you prefer `www`).
2. Vercel now gives **project-specific** record values, so copy them from **Settings → Domains** (or run `vercel domains verify cecilia-moores.xyz --project portfolio`). You will get:
   - Apex `cecilia-moores.xyz`: an **A** record for `@` pointing to the IPv4 address Vercel shows.
   - `www`: a **CNAME** record for `www` pointing to the project's CNAME target Vercel shows.
   (Older guides list `76.76.21.21` and `cname.vercel-dns.com`; use the values in your dashboard instead.)
3. At your registrar, remove any existing A/AAAA/CNAME records for `@` and `www` that point elsewhere (for example an old Framer site), then add the records from step 2.
   Alternatively, switch the domain's nameservers to Vercel's (`ns1.vercel-dns.com`, `ns2.vercel-dns.com`) and let Vercel manage DNS.
4. Wait for verification (minutes, up to 48 hours). Vercel issues the HTTPS certificate automatically.
5. If you move away from the Framer site, unpublish or remove the custom domain in Framer so it doesn't conflict.

The production URL is already set to `https://cecilia-moores.xyz` in `src/site.config.ts`, so canonical links, OG tags and the sitemap are correct once the domain points at Vercel. If you launch on a different domain, change `url` there and redeploy.

## 3. After the domain is live

- Set `plausibleDomain` in `src/site.config.ts` (after adding the site in Plausible) and push.
- Submit `https://cecilia-moores.xyz/sitemap-index.xml` in Google Search Console.
- Test the social preview with LinkedIn Post Inspector.
