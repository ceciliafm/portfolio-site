// Phones only: reorder hero tag pills visually (CSS order) so rows fill up and little
// space is left on the right. Rules (Cecilia, 17 Dec): the card's primary tag (data-lead)
// comes first; the last Notion tag stays last, on its own row; the rest are packed
// first-fit decreasing, and the row that opens with the widest leftover pill goes lower
// so the first row is led by the primary tag. Desktop and the HTML keep the Notion order.
const mq = window.matchMedia('(max-width: 640px)');
function pack() {
  document.querySelectorAll<HTMLElement>('[data-pack]').forEach((list) => {
    const items = [...list.children] as HTMLElement[];
    items.forEach((li) => { li.style.order = ''; delete li.dataset.alone; });
    if (!mq.matches || items.length < 3) return;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    const max = list.clientWidth;
    const w = (el: HTMLElement) => el.getBoundingClientRect().width;
    const last = items[items.length - 1];
    const leadText = list.dataset.lead;
    const lead = items.find((el) => leadText && el.textContent?.trim() === leadText);
    const rest = items.filter((el) => el !== last && el !== lead).map((el) => ({ el, w: w(el) })).sort((a, b) => b.w - a.w);
    const rows: { left: number; els: HTMLElement[] }[] = [];
    if (lead) rows.push({ left: max - w(lead) - gap, els: [lead] });
    const widest = rest[0]?.el;
    for (const it of rest) {
      // The widest pill never shares the lead row, so the primary tag reads first on its own terms.
      const row = rows.find((r, i) => r.left >= it.w && !(lead && i === 0 && it.el === widest));
      if (row) { row.els.push(it.el); row.left -= it.w + gap; }
      else rows.push({ left: max - it.w - gap, els: [it.el] });
    }
    // Rows that do not start with the lead tag: put the fullest one in the middle, not on top.
    const head = lead ? rows.shift()! : undefined;
    const ordered = head ? [head, ...rows.slice(1), rows[0]].filter(Boolean) : rows;
    if (head && rows.length > 2) { const first = ordered.pop()!; ordered.splice(Math.ceil(ordered.length / 2), 0, first); }
    let n = 0;
    ordered.forEach((r) => r.els.forEach((el) => (el.style.order = String(n++))));
    last.style.order = String(n);
    last.dataset.alone = ''; // CSS puts it on its own row
  });
}
pack();
document.fonts?.ready.then(pack);
mq.addEventListener('change', pack);
let t: number | undefined;
window.addEventListener('resize', () => { clearTimeout(t); t = window.setTimeout(pack, 120); });
