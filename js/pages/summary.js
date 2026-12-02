'use strict';
// Equipment Summary: merges equipment() from every page.
App.css(`
.pg-summary .bar { display: flex; gap: 12px; align-items: end; flex-wrap: wrap; margin-bottom: 12px; }
.pg-summary .tot { margin-left: auto; font-weight: 600; }
.pg-summary td.q, .pg-summary th.q { text-align: right; width: 60px; }
`);
(() => {
  // Pure: merge rows with same cat+item+provider; qty summed, distinct notes joined.
  App.mergeEquipment = (rows) => {
    const map = new Map();
    for (const r of rows || []) {
      if (!r || !String(r.item ?? '').trim()) continue;
      const cat = String(r.cat ?? '').trim() || 'Other', item = String(r.item).trim(), provider = r.provider || 'Local';
      const k = [cat, item, provider].map((s) => s.toLowerCase()).join('|');
      let m = map.get(k);
      if (!m) map.set(k, (m = { cat, item, qty: 0, notes: '', provider, _n: [] }));
      m.qty += Number(r.qty) || 0;
      const n = String(r.notes ?? '').trim();
      if (n && !m._n.includes(n)) m._n.push(n);
    }
    return [...map.values()].map(({ _n, ...m }) => ({ ...m, notes: _n.join('; ') }));
  };
  App.collectEquipment = (gig) => {
    const rows = [];
    for (const p of App.pages) {
      if (!p.equipment) continue;
      try { rows.push(...(p.equipment(gig) || [])); } catch (e) { console.warn('equipment() failed on', p.id, e); }
    }
    return App.mergeEquipment(rows);
  };
  const group = (rows) => { const g = {}; rows.forEach((r) => (g[r.cat] ||= []).push(r)); return g; };
  const totals = (rows) => `${rows.length} distinct items · ${rows.reduce((n, r) => n + r.qty, 0)} units`;
  const csv = (rows) => [['Category', 'Item', 'Qty', 'Provider', 'Notes'], ...rows.map((r) => [r.cat, r.item, r.qty, r.provider, r.notes])]
    .map((l) => l.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');

  App.page({
    id: 'summary', title: 'Equipment Summary', order: 95, printTitle: 'Equipment summary',
    render(el, gig) {
      const all = App.collectEquipment(gig);
      let prov = 'All';
      const out = App.h('div');
      const draw = () => {
        const rows = prov === 'All' ? all : all.filter((r) => r.provider === prov);
        out.replaceChildren(...Object.entries(group(rows)).map(([cat, rs]) => App.card(cat, null, App.h('div', { class: 'tbl-scroll' }, App.h('table', { class: 'tbl' },
          App.h('thead', {}, App.h('tr', {}, App.h('th', { class: 'q' }, 'Qty'), App.h('th', {}, 'Item'), App.h('th', {}, 'Provider'), App.h('th', {}, 'Notes'))),
          App.h('tbody', {}, rs.map((r) => App.h('tr', {}, App.h('td', { class: 'q' }, r.qty), App.h('td', {}, r.item), App.h('td', {}, r.provider), App.h('td', {}, r.notes)))))))),
          rows.length ? null : App.h('p', { class: 'muted' }, 'No equipment found. Add items on the other pages.'));
        tot.textContent = totals(rows);
        dl.onclick = () => App.download(new Blob([csv(rows)], { type: 'text/csv' }), 'equipment-summary.csv');
      };
      const tot = App.h('span', { class: 'tot' });
      const dl = App.h('button', {}, 'Download CSV');
      const sel = App.h('select', { 'aria-label': 'Provider filter', onchange: (e) => { prov = e.target.value; draw(); } }, ['All', 'Local', 'Venue', 'Performer'].map((x) => App.h('option', { value: x }, x)));
      el.append(App.h('div', { class: 'bar' }, App.h('label', { class: 'field' }, App.h('span', { class: 'lbl' }, 'Provider'), sel), dl, tot), out);
      draw();
    },
    print(gig) {
      const rows = App.collectEquipment(gig);
      if (!rows.length) return '';
      const e = App.esc;
      return `<p>${totals(rows)}</p>` + Object.entries(group(rows)).map(([cat, rs]) => `<h3>${e(cat)}</h3><table class="p-table"><thead><tr><th style="width:8%">Qty</th><th>Item</th><th style="width:14%">Provider</th><th>Notes</th></tr></thead><tbody>${rs.map((r) => `<tr><td>${r.qty}</td><td>${e(r.item)}</td><td>${e(r.provider)}</td><td>${e(r.notes)}</td></tr>`).join('')}</tbody></table>`).join('');
    },
  });
})();
