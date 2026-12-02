'use strict';
// Stage Production page: video, scenic, structures, SFX, other.
(function () {
  const h = App.h;
  App.css(`
.pg-production .count{margin:0 0 12px}
.pg-production .warn{margin:0 0 10px;padding:6px 10px;border-left:3px solid #e0a030;color:#e0a030}
`);
  const SOURCES = ['Touring/Performer', 'Local production', 'Venue', 'Hire company', 'Other'];
  const CATS = [
    { k: 'video', label: 'Video & LED', items: ['LED wall', 'IMAG screen', 'Projector', 'Projection screen', 'Media server', 'Camera', 'Camera operator', 'Confidence monitor', 'Video switcher', 'Video processor', 'Playback / content feed'] },
    { k: 'scenic', label: 'Scenic & Decor', items: ['Backdrop / drape', 'Kabuki drop', 'Scenic flats', 'Banners', 'Props', 'Floor / dance floor', 'Black masking', 'Set dressing', 'Carpet'] },
    { k: 'structures', label: 'Structures', items: ['Ground support', 'Truss', 'Rigging points', 'Riser deck', 'Thrust / catwalk', 'Delay tower', 'Mix position platform', 'Camera riser', 'Barricade'] },
    { k: 'sfx', label: 'Special Effects', items: ['CO2 jets', 'Pyro (licensed)', 'Confetti cannon', 'Flame unit', 'Streamer cannon', 'Snow', 'Bubbles', 'Cryo', 'Smoke / haze machine', 'Laser'],
      warn: 'Pyrotechnics and flame effects require licensed operators and written venue/authority approval before the event.' },
    { k: 'other', label: 'Other', items: [] },
  ];
  const LISTS = { video: App.gearList('video'), sfx: App.gearList('sfx'), structures: App.gearList('lxControl', (r) => /Truss|Motor|Ground/.test(r.kind)) };
  const mk = (a) => a.map((x) => ({ id: App.uid(), item: x[0], details: x[1] || '', qty: x[2], source: x[3] || 'Local production', position: x[4] || '', notes: x[5] || '' }));
  const rows = (p, k) => (p[k] ||= []);
  const all = (p) => CATS.flatMap((c) => rows(p, c.k).filter((x) => x.item));

  App.page({
    id: 'production', title: 'Stage Production', order: 70, key: 'production', printTitle: 'Stage Production',
    defaults: () => ({ video: [], scenic: [], structures: [], sfx: [], other: [] }),
    festival: () => ({
      video: mk([['LED wall', '8 m x 4 m, 3.9 mm pitch', 1, 'Hire company', 'Upstage'], ['IMAG screen', '6 m x 3.4 m', 2, 'Hire company', 'Stage left and right'], ['Camera', 'Broadcast, with operator', 3, 'Hire company', 'FOH, pit, stage'], ['Media server', 'Resolume / disguise', 1, 'Touring/Performer', 'FOH', 'Operator travels']]),
      scenic: mk([['Backdrop / drape', 'Black, 12 m wide', 1, 'Venue', 'Upstage'], ['Banners', 'Artist logo, 3 m x 2 m', 2, 'Touring/Performer', 'Stage left and right']]),
      structures: mk([['Riser deck', '2.4 x 2.4 m, 0.6 m high', 1, 'Venue', 'Upstage centre', 'Drums']]),
      sfx: mk([['CO2 jets', '', 4, 'Hire company', 'Downstage edge', 'Operator supplied by hire company'], ['Confetti cannon', '', 2, 'Hire company', 'Stage left and right', 'Final song only']]),
      other: [],
    }),
    render(el, gig) {
      const p = gig.production;
      const counter = h('p', { class: 'count muted' });
      const update = () => { counter.textContent = `${all(p).length} items · ${CATS.filter((c) => rows(p, c.k).length).length} categories`; };
      update();
      el.append(counter);
      CATS.forEach((c) => {
        const t = App.table(rows(p, c.k), [
          { key: 'item', label: 'Item', list: c.items },
          { key: 'details', label: 'Details', placeholder: 'Size, spec', list: LISTS[c.k] },
          { key: 'qty', label: 'Qty', type: 'number', width: '70px', min: 0 },
          { key: 'source', label: 'Source', type: 'select', options: SOURCES, width: '160px' },
          { key: 'position', label: 'Position' },
          { key: 'notes', label: 'Notes' },
        ], { newRow: () => ({ item: '', details: '', qty: 1, source: 'Local production', position: '', notes: '' }), addLabel: 'Add item', empty: 'Nothing requested.', onChange: update });
        el.append(App.card(c.label, null, c.warn ? h('p', { class: 'warn' }, c.warn) : null, t));
      });
    },
    print(gig) {
      const p = gig.production || {};
      return CATS.map((c) => {
        const rs = (p[c.k] || []).filter((x) => x.item);
        if (!rs.length) return '';
        return `<h3>${App.esc(c.label)}</h3><table class="p-table"><tr><th>Item</th><th>Details</th><th>Qty</th><th>Source</th><th>Position</th><th>Notes</th></tr>${rs.map((x) => `<tr><td>${App.esc(x.item)}</td><td>${App.esc(x.details)}</td><td>${App.esc(x.qty)}</td><td>${App.esc(x.source)}</td><td>${App.esc(x.position)}</td><td>${App.esc(x.notes)}</td></tr>`).join('')}</table>` +
          (c.warn ? `<p><em>${App.esc(c.warn)}</em></p>` : '');
      }).join('');
    },
    equipment: (gig) => all(gig.production || {}).map((x) => ({ cat: 'Stage production', item: x.details ? `${x.item} — ${x.details}` : x.item, qty: x.qty, notes: ['Touring/Performer', 'Venue'].includes(x.source) || !x.source ? x.notes : [x.notes, x.source].filter(Boolean).join(' — '), provider: x.source === 'Touring/Performer' ? 'Performer' : x.source === 'Venue' ? 'Venue' : 'Local' })),
  });
})();
