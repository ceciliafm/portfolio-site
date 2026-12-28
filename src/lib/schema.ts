/**
 * Structured data shared by every page. Built only from the copy file, so it
 * always matches what the page says. Pages reference the person by @id.
 */
import { site } from '../site.config';
import { seo, hero, about, contactLinks } from '../content/copy';

export const personId = `${site.url}/#person`;
export const websiteId = `${site.url}/#website`;

export const person = {
  '@type': 'Person',
  '@id': personId,
  name: hero.name,
  url: site.url,
  image: new URL('/og.png', site.url).href,
  jobTitle: about.sub.split('.')[0], // "Brand and product marketer"
  description: about.sub,
  knowsAbout: [...hero.tags, ...about.cards.map((c) => c.title)],
  knowsLanguage: ['English', 'Spanish', 'French'],
  email: `mailto:${contactLinks.email}`,
  homeLocation: { '@type': 'Place', name: 'Lisbon, Portugal' },
  sameAs: [contactLinks.linkedinUrl],
};

export const website = {
  '@type': 'WebSite',
  '@id': websiteId,
  url: site.url,
  name: hero.name,
  description: seo.description,
  inLanguage: 'en',
  publisher: { '@id': personId },
};

/** Breadcrumb trail. Google needs a name on every item. */
export const breadcrumbs = (trail: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: hero.name, path: '/' }, ...trail].map((t, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: t.name,
    item: new URL(t.path, site.url).href,
  })),
});
