# Deploy

The site is a static Astro build. Vercel detects Astro automatically; `vercel.json` pins the build command (`npm run build`) and output (`dist`) and adds caching and security headers.

## 0. GitHub repository

The code lives in the private repo `ceciliafm/portfolio-site`.

For Claude to push to it, the **Claude GitHub App** must be installed on that repo. Connecting GitHub to claude.ai links your account, but it does not by itself give the app access to a repository you create later.

1. Go to https://github.com/apps/claude/installations/select_target and choose your account (`ceciliafm`).
2. Under **Repository access**, either pick **All repositories**, or keep **Only select repositories** and add `portfolio-site`. Save.
3. If it still fails, reconnect GitHub in claude.ai Settings → Connectors so the installation is re-linked.

Manual fallback from your Mac (uses `portfolio.zip` from the project files, which includes the git history):

```bash
unzip portfolio.zip -d ~/Sites && cd ~/Sites/portfolio
git remote add origin https://github.com/ceciliafm/portfolio-site.git
git push -u origin main
```

## 1. Preview deployment (needs your Vercel login)

Pick one:

**A. From GitHub (recommended, gives a preview for every push)**
1. Go to https://vercel.com/new and choose **Import Git Repository**.
2. Select `ceciliafm/portfolio-site` (grant the Vercel GitHub app access to it if asked).
3. Leave the defaults (Framework: Astro, Build: `npm run build`, Output: `dist`) and click **Deploy**.
4. Every push to a branch now gets a preview URL; pushes to `main` go to production.

**B. From your computer with the CLI**
```bash
npm i -g vercel
vercel login
cd ~/Sites/portfolio
vercel          # preview deployment
vercel --prod   # production, when you're happy
```

Node version: Vercel's default (Node 26 LTS, or 24/22) all satisfy Astro 7's requirement of Node 22.23+.

## 2. Connect cecilia-moores.xyz (DNS not touched yet)

1. In the Vercel project: **Settings → Domains → Add**, enter `cecilia-moores.xyz`, then add `www.cecilia-moores.xyz` and set it to redirect to the apex (or the other way round if you prefer `www`).
2. Vercel now gives **project-specific** record values, so copy them from **Settings → Domains** (or run `vercel domains verify cecilia-moores.xyz --project portfolio-site`). You will get:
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
