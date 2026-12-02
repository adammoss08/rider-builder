'use strict';
// Export / PDF: ordered rider preview (.rider-doc) + shared print CSS.
App.css(`
.rider-doc { --acc: #16b8c4; color: #000; font: 10pt/1.4 Arial, Helvetica, sans-serif; }
.rider-doc h3 { color: var(--acc); border-bottom: 1.5px solid var(--acc); padding-bottom: 2px; margin: 14px 0 6px; font-size: 12pt; }
.rider-doc h2 { margin: 0 0 8px; font-size: 16pt; }
.rider-doc .p-table { width: 100%; border-collapse: collapse; font-size: 9.5pt; margin: 4px 0 10px; }
.rider-doc .p-table th, .rider-doc .p-table td { border: 1px solid #999; padding: 3px 5px; text-align: left; vertical-align: top; }
.rider-doc .p-table thead th, .rider-doc .p-table th { background: #e9eef1; }
.rider-doc .p-table tr { break-inside: avoid; page-break-inside: avoid; }
.rider-doc .p-section { break-before: page; page-break-before: always; }
.rider-doc .cover { text-align: center; padding-top: 20mm; }
.rider-doc .cover img { max-height: 40mm; max-width: 90mm; }
.rider-doc .cover h1 { font-size: 30pt; letter-spacing: .1em; color: var(--acc); margin: 16mm 0 4mm; }
.rider-doc .cover .toc { text-align: left; max-width: 110mm; margin: 14mm auto 0; }
.rider-doc .watermark { position: absolute; top: 40%; left: 0; right: 0; text-align: center; font-size: 120pt; font-weight: 700; color: rgba(0,0,0,.08); transform: rotate(-35deg); pointer-events: none; }
.pg-document .paper { background: #fff; width: 210mm; max-width: 100%; box-sizing: border-box; padding: 14mm; position: relative; overflow: hidden; box-shadow: 0 2px 12px #0008; }
.pg-document .paper .rider-doc .p-section { border-top: 2px dashed #bbb; padding-top: 8mm; margin-top: 8mm; }
.pg-document .sec-list { list-style: none; padding: 0; margin: 0; }
.pg-document .sec-list li { display: flex; gap: 10px; align-items: center; padding: 4px 0; border-bottom: 1px solid var(--line); }
.pg-document .sec-list li > span.nm, .pg-document .sec-list li > label.toggle { flex: 1; }
@page { size: A4; margin: 14mm; }
@media print {
  .rider-doc .watermark { position: fixed; }
  .no-print { display: none !important; }
  .pg-document .paper { box-shadow: none; padding: 0; width: auto; overflow: visible; }
  .rider-doc .p-section { border-top: 0 !important; padding-top: 0 !important; margin-top: 0 !important; }
}
`);
(() => {
  const printable = (p) => p.print && p.id !== 'invoice' && p.id !== 'document';
  const orderOf = (ex) => {
    const ids = App.pages.filter(printable).map((p) => p.id);
    const o = (ex.order || []).filter((id) => id === 'cover' || ids.includes(id));
    if (!o.includes('cover')) o.unshift('cover');
    ids.forEach((id) => { if (!o.includes(id)) o.push(id); });
    return o;
  };
  const titleOf = (p) => p.printTitle || p.title;

  async function riderHtml(gig) {
    const ex = gig.export, i = gig.info || {}, e = App.esc;
    const secs = [];
    for (const id of orderOf(ex)) {
      if (id === 'cover' || ex.include?.[id] === false) continue;
      const p = App.pages.find((x) => x.id === id);
      if (!p) continue;
      let html = '';
      try { html = p.print(gig) || ''; } catch (err) { console.warn('print() failed on', id, err); }
      if (html) secs.push({ title: titleOf(p), html });
    }
    const logo = await App.logoSrc(gig);
    const by = [i.preparedBy, i.role].filter(Boolean).join(' — ');
    const cover = `<div class="cover">${logo ? `<img src="${e(logo)}" alt="">` : ''}<h1>TECHNICAL RIDER</h1>
<h2>${e(i.artist)}</h2><div>${e(i.project)}</div><div>${e([i.event, i.venue, i.city].filter(Boolean).join(' · '))}</div><div>${e([i.date, i.showTime].filter(Boolean).join(' · '))}</div>
<p style="margin-top:14mm">${[by, i.company, i.email, i.phone].filter(Boolean).map(e).join('<br>')}</p>
<div class="toc"><h3>Contents</h3><ol style="margin:0;padding-left:18px">${secs.map((s) => `<li>${e(s.title)}</li>`).join('')}</ol></div></div>`;
    return (ex.watermark ? '<div class="watermark">DRAFT</div>' : '') + cover +
      secs.map((s, n) => `<section class="p-section"><h2>${n + 1}. ${e(s.title)}</h2>${s.html}</section>`).join('');
  }

  async function printRider(gig) {
    document.getElementById('print-root')?.remove();
    const root = App.h('div', { id: 'print-root', class: 'rider-doc' });
    root.style.setProperty('--acc', gig.export.accent);
    root.innerHTML = await riderHtml(gig);
    document.body.append(root);
    document.body.classList.add('printing');
    window.addEventListener('afterprint', () => { root.remove(); document.body.classList.remove('printing'); }, { once: true });
    await Promise.all([...root.querySelectorAll('img')].map((i) => i.decode().catch(() => {})));
    window.print();
  }

  App.page({
    id: 'document', title: 'Export / PDF', order: 110, key: 'export',
    defaults: () => ({ order: ['cover', ...App.pages.filter(printable).map((p) => p.id)], include: Object.fromEntries(['cover', ...App.pages.filter(printable).map((p) => p.id)].map((id) => [id, true])), watermark: false, accent: '#16b8c4' }),
    festival() { return this.defaults(); },
    render(el, gig) {
      const ex = gig.export;
      ex.include ||= {}; ex.accent ||= '#16b8c4';
      ex.order = orderOf(ex);
      const paper = App.h('div', { class: 'paper' });
      const root = App.h('div', { class: 'rider-doc' });
      paper.append(root);
      let tick = 0;
      const preview = async () => {
        const t = ++tick;
        const html = await riderHtml(gig);
        if (t !== tick) return;
        root.style.setProperty('--acc', ex.accent);
        root.innerHTML = html;
      };
      const list = App.h('ul', { class: 'sec-list' });
      const drawList = () => {
        list.replaceChildren(...ex.order.map((id, n) => {
          const p = App.pages.find((x) => x.id === id);
          const name = id === 'cover' ? 'Cover page' : p ? titleOf(p) : id;
          const mv = (d) => { const j = n + d; if (j < 0 || j >= ex.order.length) return; [ex.order[n], ex.order[j]] = [ex.order[j], ex.order[n]]; App.save(); drawList(); preview(); };
          return App.h('li', {},
            id === 'cover' ? [App.h('span', { style: 'width:36px' }), App.h('span', { class: 'nm' }, name)] : App.toggle(ex.include, id, name, preview),
            App.h('button', { 'aria-label': `Move ${name} up`, disabled: n === 0, onclick: () => mv(-1) }, '↑'),
            App.h('button', { 'aria-label': `Move ${name} down`, disabled: n === ex.order.length - 1, onclick: () => mv(1) }, '↓'));
        }));
      };
      ex.order.forEach((id) => { if (ex.include[id] == null) ex.include[id] = true; });
      drawList();
      el.append(
        App.h('div', { class: 'no-print' },
          App.card('Sections', 'Choose what goes in the rider and in what order. The invoice prints separately from its own page.', list),
          App.card('Options', null, App.h('div', { class: 'row' },
            App.toggle(ex, 'watermark', 'DRAFT watermark', preview),
            App.field(ex, 'accent', { label: 'Accent colour', type: 'color', onChange: preview }),
            App.h('button', { class: 'primary', onclick: () => printRider(gig) }, 'Print / Save as PDF')))),
        paper);
      preview();
    },
  });
})();
