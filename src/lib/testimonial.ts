/**
 * Testimonial (brand system component): a large quote after a cobalt square marker,
 * then the person's name and their title and company. No photo; an optional logo chip.
 * Used by the homepage Testimonials section and by case studies, where any quote block
 * that ends "— Name, Title, Company" becomes one.
 */
export type Testimonial = { quote: string; name: string; role: string; logo?: { src: string; width: number } };

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const unquote = (s: string) => s.trim().replace(/^["“”']+|["“”']+$/g, '').trim();

/** "“Quote.” — Name, Title, Company" -> { quote, name, role: "Title, Company" }, else null */
export function parseTestimonial(text: string): Testimonial | null {
  const m = text.replace(/\s+/g, ' ').match(/^(.+?)\s+[—–]\s+([^,—–]+),\s*(.+)$/) ?? text.replace(/\s+/g, ' ').match(/^(.+?["”])\s+-\s+([^,]+),\s*(.+)$/);
  if (!m) return null;
  const quote = unquote(m[1]);
  if (!quote) return null;
  return { quote, name: m[2].trim(), role: m[3].trim() };
}

export function testimonialHtml(t: Testimonial, size: 'large' | 'card' = 'card') {
  const logo = t.logo
    ? `<span class="testimonial-logo"><img src="${esc(t.logo.src)}" alt="" width="${t.logo.width}" height="24" loading="lazy" decoding="async"></span>`
    : '';
  return `<figure class="testimonial testimonial-${size} reveal"><blockquote><p>“${esc(t.quote)}”</p></blockquote><figcaption><span class="testimonial-names"><span class="testimonial-name">${esc(t.name)}</span><span class="testimonial-role">${esc(t.role)}</span></span>${logo}${size === 'large' && !t.logo ? '<span class="testimonial-squares" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>' : ''}</figcaption></figure>`;
}
