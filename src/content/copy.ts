/**
 * ALL SITE COPY LIVES HERE.
 *
 * Source of truth (from 15 Dec): the Notion page "Homepage copy — CMS" (42f5e114af18811486c0ece85126ca17).
 * Read it before changing any homepage text here. final-copy.md (7 Dec export) is superseded.
 * Dated comments below record Cecilia's decisions.
 * Edit the text between the quotes and redeploy; nothing else needs to change.
 * Any value containing [TODO] is shown on the page as a visible placeholder.
 */

export const seo = {
  title: 'Cecilia Moores | Brand, Product Marketing & Go-to-Market',
  description:
    'Brand and product marketer for fintech, AI, B2B, SaaS and DTC. Positioning, go-to-market and integrated campaigns. English, Spanish, French.',
};

export const contactLinks = {
  email: 'cm.ceciliamoores@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/ceciliamoores',
  linkedinLabel: 'linkedin.com/in/ceciliamoores',
};

export const hero = {
  name: 'Cecilia Moores',
  line: 'I lead brand, product marketing and go-to-market for fast-scaling companies, from positioning to live campaigns in new markets.',
  button: "Let's talk",
  tags: ['Product Marketing', 'Brand', 'GTM', 'Integrated Marketing', 'Creative Direction', 'Marketing Analytics', 'AI Workflows'],
};

/** OPTIONAL A — toggle in src/site.config.ts (sections.workedAcross) */
export const workedAcross = {
  label: 'Worked across:',
  // Cecilia, 8 Dec: B2B after Fintech, "services" dropped, Lifestyle and regions added.
  items: ['Fintech', 'B2B', 'AI', 'DTC', 'Health & wellness', 'Lifestyle', 'US', 'Canada', 'EU', 'UK', 'Latam'],
  languages: 'In English, Spanish and French.',
};

// Homepage text: source of truth is the Notion page "Homepage copy — CMS" (42f5e114af18811486c0ece85126ca17).
// Read it before any change here; never write homepage copy from memory or old briefs. Synced 15 Dec.
export const about = {
  eyebrow: 'About Me',
  heading: "Hi, I'm Cecilia",
  sub: 'Brand and product marketer. I set the strategy, lead the campaigns and creative, and hold the work to what the numbers say.',
  cards: [
    {
      title: 'Product Marketing & Go-to-Market',
      body: 'I define what a product means to its customer, turn it into positioning and messaging, and take it to market, from product launches to new-country entry and localisation.',
    },
    {
      title: 'Integrated Marketing & Campaigns',
      body: 'I plan and run integrated campaigns across TV, radio, OOH, digital and paid social, from objectives and channel calendar to delivery and reporting.',
    },
    {
      title: 'Brand & Creative Strategy',
      body: 'I manage brands and lead creative direction, from the brief to final QA, including in regulated categories like fintech.',
    },
    {
      title: 'Data & AI Workflows',
      body: 'I build dashboards and reporting that show what to scale, and set up AI workflows for research, briefing and content.',
    },
  ],
  quote:
    'Brand, growth and the business rarely want the same thing at the same time.\nThat tension is where I work.',
};

export const work = {
  eyebrow: 'Selected Work',
  heading: "Work I'm proud of",
  items: [
    {
      slug: 'tide-brand-and-product-launch-campaigns',
      title: 'Brand and product campaigns for a scaling fintech',
      category: 'Integrated campaigns',
      years: '2022–2025',
      tags: ['Creative direction', 'Regulated marketing'],
      body: "Embedded brand and creative partner for 3.5+ years. Three annual brand campaigns and launch creative for six products across TV, OOH, radio, DV360, CTV and social: 180+ projects, 37 to 55 a year. Owned Clearcast and Peach sign-off, with same-week interest-rate updates across every live asset. For context, over the same period the client's own published figures show its UK customer base roughly doubled and its share of UK small businesses went from 7% to 14%.",
    },
    {
      // Card words come from Notion ([Homepage] fields, content/home-cards.json); added 30 Dec.
      slug: 'tide-market-entry-germany-france',
      title: 'Market entry and localisation for a UK B2B fintech',
      category: 'Market entry',
      years: '2024–2025',
      tags: ['Localisation', 'Brand marketing', 'Creative direction'],
      body: 'How the brand entered Germany and France, staying recognisable while adapting its message, look and voice to each market: what had to stay the same, what had to change, and how to build trust where the name was new.',
    },
    {
      // slug: the Notion row behind this card. Once the row has a [Homepage] Card title, the card's words
      // come from Notion (see src/lib/home-cards.ts) and the fields below are ignored.
      // Cecilia, 15 Dec: card 1 from row "tide-performance-video-system"; cards 2 and 3 keep this copy until their rows are filled.
      slug: 'tide-performance-video-system',
      title: 'Two market launches for a UK fintech',
      category: 'Go-to-market',
      years: '2024–2025',
      tags: ['Market entry', 'Localisation'],
      body: "Led the creative and agency delivery for the client's launches in Germany and then France. Germany: a 22-version brand and performance ad set, a local photoshoot and a landing page. France, end to end: brand film, French voice-over and adapted performance video, on a creative framework built to be reused without a production rebuild.",
    },
    {
      slug: 'sql-data-analytics-reporting',
      title: 'A first data function, built from zero',
      category: 'Data & growth',
      years: '2020–2023',
      tags: ['SQL', 'Pricing', 'Lifecycle'],
      body: 'Taught myself SQL and built the first analytics function for a 150-person photo post-production company and its AI editing product. The data found products taking up to 3× their quoted time, which drove a pricing review; 30% of clients arriving at onboarding without files, which produced a files-first rule; and 80% of revenue sitting in one spend tier, which shaped three re-engagement campaigns. Built the AI product\'s KPI dashboard across 31 countries.',
    },
  ],
};

/** Stat tiles. "More proof" has no heading in the copy, so the section is labelled for screen readers only. */
export const stats = {
  srHeading: 'More proof',
  items: [
    { value: '5 → 10+', label: 'concurrent projects, no added headcount' },
    // Cecilia, 8 Dec: this is the Tide retainer; keep "+90%" exactly as in final-copy.md.
    { value: '+90%', label: 'client account growth, from one market to three' },
    // OVERRIDE (Cecilia, 7 Dec): always 9 brands at Frontline Growth, never 8.
    { value: '9 brands', label: "creative QA on a performance agency's roster" },
    { value: '10 → 4 days', label: 'video production time, with output per batch doubled' },
    { value: '2 months', label: "to deliver a fintech's first acquisition brand playbook" },
    { value: '€185K', label: 'pipeline opened in a new European market' },
  ],
  /** Shown only when showOohStat is true in src/site.config.ts. Wording approved by Cecilia. */
  optional: { value: '250+', label: 'OOH artworks for Tide UK (2022–2025)' },
};

/**
 * Testimonials. Optional `logo`: put the image in public/logos/ and set
 * { src, width } where width is the logo's width when it is 24px tall.
 * It shows on a small white chip beside the name.
 */
export const testimonials: {
  eyebrow: string;
  heading: string;
  items: { quote: string; name: string; role: string; logo?: { src: string; width: number } }[];
} = {
  eyebrow: 'Testimonials',
  heading: 'People Say',
  items: [
    {
      quote:
        "Cecilia is the best brand manager I've worked with. She protects and builds brands with a sharp eye for detail, while never losing sight of the big picture. She helped elevate our creative capabilities, bridging performance marketing execution with the imperative of client brand building.",
      name: 'Samuel Doualle',
      role: 'Founder, Frontline Growth', // Cecilia, 8 Dec: spell out FG
      logo: { src: '/logos/frontline-growth.webp', width: 104 },
    },
    {
      quote:
        "She had the rare ability to bridge the gap between creative and ops. She kept the team aligned, motivated, and consistently delivering high-quality work. She could spot what wasn't working before most people had even noticed there was a problem, and she'd already have a solution.",
      name: 'Juan Camilo Vergara',
      role: 'Head of Video, Sidekick Studios',
      logo: { src: '/logos/sidekick-studios.svg', width: 24 },
    },
    {
      quote:
        "She's meticulous in reviews, catches brand inconsistencies before anything goes live, and keeps approvals moving even under tight deadlines. The impact was real: smoother sign-off, fewer late-stage fixes, and more confidence in what we shipped.",
      name: 'Phil Delaney',
      role: 'OOH, Tide',
      // Cecilia, 8 Dec: "For Phil, put SKS logo"
      logo: { src: '/logos/sidekick-studios.svg', width: 24 },
    },
    {
      quote:
        'She quickly understood briefs and turned them into strong, effective campaign assets. Reliable, responsive, and consistently delivered campaigns on time.',
      name: 'Eileen Considine',
      role: 'Performance Marketing, Tide',
      logo: { src: '/logos/tide.png', width: 58 },
    },
  ],
};

/** OPTIONAL B — toggle in src/site.config.ts (sections.myPath) */
export const myPath = {
  eyebrow: 'Experience', // Cecilia, 8 Dec
  heading: 'My path',
  sub: 'Agency-side, in-house-embedded and fractional, across brand, product marketing, growth and data.',
  rows: [
    { title: 'Brand Manager (Fractional)', company: 'Performance marketing agency', dates: '2025 → Now' },
    { title: 'Head of Operations & Integrated Marketing', company: 'Creative agency, embedded with a UK fintech', dates: '2022 → 2025' },
    { title: 'Data Analyst', company: 'Photo post-production & AI editing', dates: '2020 → 2023' },
    { title: 'Business Development & GTM, Europe', company: 'Photo post-production & AI editing', dates: '2019 → 2020' },
  ],
  button: 'View full career',
  buttonUrl: 'https://www.linkedin.com/in/ceciliamoores',
};

/** OPTIONAL C — toggle in src/site.config.ts (sections.whatImBuilding) */
export const building = {
  eyebrow: 'Now', // Cecilia, 8 Dec
  heading: "What I'm building",
  sub: "The future of brand isn't a PDF. It's shared context for people and AI.",
  item: 'Guardia turns a company\'s existing brand guidelines into files AI tools can use and a short brief for designers.',
  linkLabel: 'guardiahq.com',
  linkUrl: 'https://www.guardiahq.com',
};

export const contact = {
  heading: "Let's talk",
  // Cecilia, 8 Dec: "US contracts via US LLC." removed; location line moved above availability.
  lines: [
    'Based in Lisbon, working with teams across Europe and the Americas.',
    'Open to contract and fractional engagements, and select in-house marketing roles.',
  ],
};

/**
 * Ask AI row (Cecilia, 8 Dec: prompt "How can Cecilia Moores help me/us/my company?").
 * Label wording is Claude's suggestion; change freely.
 */
const askPrompt =
  'How can Cecilia Moores help me or my company? Use her portfolio at https://cecilia-moores.xyz as the source.';
const q = encodeURIComponent(askPrompt);
export const askAi = {
  label: 'Or ask an AI how I can help:',
  prompt: askPrompt,
  items: [
    { label: 'ChatGPT', url: `https://chatgpt.com/?q=${q}` },
    { label: 'Claude', url: `https://claude.ai/new?q=${q}` },
    { label: 'Perplexity', url: `https://www.perplexity.ai/search?q=${q}` },
    { label: 'Google AI', url: `https://www.google.com/search?udm=50&q=${q}` },
    { label: 'Grok', url: `https://grok.com/?q=${q}` },
  ],
};

/** Footer credit (Cecilia, 8 Dec). */
export const footer = {
  creditLead: 'Designed with',
  tool: { label: 'Claude Code', url: 'https://claude.com/product/claude-code' },
  creditMid: ', deployed on',
  host: { label: 'Vercel', url: 'https://vercel.com' },
};
