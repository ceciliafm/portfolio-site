/**
 * Tag colour families (21 Dec test, Cecilia). Each tag pill gets data-family, and the colours
 * come from html[data-tag-colors] in global.css: 'off' = all cobalt (live look), 'a' = soft
 * multi-tint, 'b' = violet, pink, yellow and coral. Sector tags stay cobalt (the brand colour).
 * Unknown tags fall back to 'marketing', so a new Notion tag never breaks the look.
 */
export type TagFamily = 'marketing' | 'creative' | 'data' | 'ai' | 'sector';

// 21 Dec (hers): sectors stay cobalt like the hero; the work categories get the colours.
const families: Record<Exclude<TagFamily, 'marketing'>, string[]> = {
  creative: ['creative direction', 'creative testing', 'creative systems', 'ooh', 'tv', 'radio'],
  data: ['data & analytics', 'marketing analytics', 'pricing', 'account management'],
  ai: ['ai', 'ai workflows', 'ai automation', 'ai agents', 'ai marketing'],
  sector: ['fintech', 'b2b', 'dtc', 'health & wellness', 'lifestyle', 'saas', 'crypto'],
};

export function tagFamily(tag: string): TagFamily {
  const t = tag.trim().toLowerCase();
  for (const [f, list] of Object.entries(families)) if (list.includes(t)) return f as TagFamily;
  return 'marketing';
}
