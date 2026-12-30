/**
 * Site settings. This is the only file you need to touch to switch
 * optional sections on or off, change the accent colour, or turn on analytics.
 * All visible words live in src/content/copy.ts.
 */
export const site = {
  /** Production URL, used for canonical links, Open Graph and the sitemap. */
  url: 'https://cecilia-moores.xyz',

  /**
   * Optional sections. Set to true to show, false to hide.
   * Each one is self-contained, so hiding it changes nothing else on the page.
   */
  sections: {
    workedAcross: false, // A. "Worked across" strip under the hero (Cecilia removed it, 30 Dec)
    myPath: true, // B. Career table, after Testimonials
    whatImBuilding: true, // C. Guardia, before Contact (Cecilia turned it on, 8 Dec)
  },

  /**
   * Optional extra stat tile: "250+ OOH artworks for Tide UK (2022–2025)".
   * Off by default: six tiles fill the grid exactly, and the Selected Work
   * section names no companies. With it on, the tile spans the full grid width.
   */
  showOohStat: false,

  /**
   * Accent colour. Pick one of the presets below (see README for the reasoning).
   * Both pass WCAG AA on white and on the dark theme.
   */
  accent: 'cobalt' as 'cobalt' | 'magenta',


  /**
   * Vercel Web Analytics (Cecilia, 28 Dec): free on the Hobby plan, no cookies, so no banner.
   * Numbers: Vercel dashboard, portfolio-site, Analytics.
   */
  vercelAnalytics: true,

  /**
   * Plausible analytics. Leave empty to load no analytics at all.
   * Set to your domain (e.g. 'cecilia-moores.xyz') once the site exists in Plausible.
   * Plausible sets no cookies, so no cookie banner is needed.
   */
  plausibleDomain: '',
  plausibleSrc: 'https://plausible.io/js/script.js',
};

export const accents = {
  cobalt: { light: '#2b50f6', dark: '#7b8cff', soft: '43 80 246' },
  magenta: { light: '#c2187e', dark: '#ff6fbf', soft: '194 24 126' },
} as const;
