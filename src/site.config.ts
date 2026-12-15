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
    workedAcross: true, // A. "Worked across" strip under the hero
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
  accent: 'cobalt' as 'cobalt' | 'magenta' | 'yellow',

  /**
   * Second colour for pills only (test, 15 Dec): 'yellow' puts the logo yellow
   * #FAFF5A on the hero tags and pills, with ink text. '' keeps pills in the accent.
   */
  highlight: 'yellow' as '' | 'yellow',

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
  /**
   * Logo yellow #FAFF5A (test, 15 Dec). The yellow is too light to be text or a
   * white-text button on white (1.08:1), so in the light theme it is a highlighter
   * fill behind ink text (18:1), and any yellow-family text uses the derived olive
   * #6D7000 (5.3:1). In the dark theme the yellow itself is the accent (18:1).
   * Extra rules for it live at the end of global.css under [data-accent='yellow'].
   */
  yellow: { light: '#6d7000', dark: '#faff5a', soft: '250 255 90', solid: '#faff5a', onSolid: '#0b0b0d' },
} as const;
