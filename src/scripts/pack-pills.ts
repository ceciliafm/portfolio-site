// Phones only: reorder hero tag pills visually (CSS order) so each row fills up and
// little space is left on the right. First-fit decreasing on measured widths.
// Desktop and the HTML source keep the Notion order (for screen readers and SEO).
const mq = window.matchMedia('(max-width: 640px)');
function pack() {
  document.querySelectorAll<HTMLElement>('[data-pack]').forEach((list) => {
    const items = [...list.children] as HTMLElement[];
    items.forEach((li) => (li.style.order = ''));
    if (!mq.matches) return;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    const max = list.clientWidth;
    const sized = items.map((el) => ({ el, w: el.getBoundingClientRect().width })).sort((a, b) => b.w - a.w);
    const rows: { left: number; els: HTMLElement[] }[] = [];
    for (const it of sized) {
      const row = rows.find((r) => r.left >= it.w);
      if (row) { row.els.push(it.el); row.left -= it.w + gap; }
      else rows.push({ left: max - it.w - gap, els: [it.el] });
    }
    let n = 0;
    rows.forEach((r) => r.els.forEach((el) => (el.style.order = String(n++))));
  });
}
pack();
document.fonts?.ready.then(pack);
mq.addEventListener('change', pack);
let t: number | undefined;
window.addEventListener('resize', () => { clearTimeout(t); t = window.setTimeout(pack, 120); });
