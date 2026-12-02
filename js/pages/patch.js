'use strict';
// Patch & Network page. See SPEC.md.
(() => {
  const h = App.h;
  const S = App.svg;
  const esc = App.esc;

  App.css(`
.pg-patch .qa{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.pg-patch .flow{background:#11161d;border:1px solid #2a3340;border-radius:8px;padding:8px;overflow:auto}
.pg-patch .flow svg{width:100%;min-width:640px;max-width:900px;height:auto;display:block}
.pg-patch .diag{max-width:100%;border-radius:6px;display:block;margin:8px 0}
.pg-patch .diag-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:8px}
`);

  const TYPES = ['Stagebox', 'Network', 'Console local I/O', 'Splitter', 'Other'];
  const MODELS = [...new Set([...App.gearList('consoles', (r) => /Rack|stagebox/i.test(r.kind)), ...App.gearList(['stageboxes', 'network']), ...['DiGiCo SD-Rack', 'DiGiCo SD-MiNi Rack', 'Yamaha Rio3224-D2', 'Yamaha Rio1608-D2', 'Avid Stage 64', 'A&H DX168', 'A&H GX4816', 'Midas DL16', 'Focusrite RedNet MP8R', 'RME MADI router', 'Optocore', 'Dante AVIO', 'Behringer S32']])];
  const LOCS = ['FOH', 'Stage left', 'Stage right', 'Upstage', 'Monitor world', 'Drum riser', 'Side stage', 'Broadcast position'];
  const CONNS = ['Optic', 'MADI coax', 'MADI optical', 'Dante primary/secondary', 'Dante primary', 'CAT6 / AES50', 'SoundGrid', 'GigaACE', 'Analog multicore', 'AES/EBU', 'Fibre (Optocore loop)'];
  const SPLITS = ['Gain sharing', 'Analogue split', 'Digital split (separate preamps)', 'None / single console', 'Other'];
  const COMMON_ENDS = ['Playback rig', 'Recorder', 'Broadcast truck', 'PA processor', 'Shout system'];
  const PROTOCOLS = ['Dante', 'AES67', 'MADI', 'SoundGrid', 'AVB/Milan', 'AES50', 'Optocore', 'Analogue only', 'Other'];
  const TOPOS = ['Star', 'Daisy chain', 'Ring', 'Point-to-point', 'Other'];
  const REDUND = ['None', 'Dual network (primary/secondary)', 'Redundant ring', 'Dual fibre'];
  const CLOCKS = ['FOH console', 'Monitor console', 'Stagebox', 'External word clock', 'Dante grandmaster/preferred leader', 'Other'];
  const RATES = ['44.1 kHz', '48 kHz', '88.2 kHz', '96 kHz', '192 kHz'];
  const PRESETS = {
    'Standard Dante': { protocol: 'Dante', topology: 'Star', redundancy: 'None', clock: 'Dante grandmaster/preferred leader', sampleRate: '48 kHz' },
    'Redundant Dante': { protocol: 'Dante', topology: 'Star', redundancy: 'Dual network (primary/secondary)', clock: 'Dante grandmaster/preferred leader', sampleRate: '48 kHz' },
    MADI: { protocol: 'MADI', topology: 'Point-to-point', redundancy: 'None', clock: 'FOH console', sampleRate: '48 kHz' },
    SoundGrid: { protocol: 'SoundGrid', topology: 'Star', redundancy: 'None', clock: 'FOH console', sampleRate: '48 kHz' },
    AES50: { protocol: 'AES50', topology: 'Point-to-point', redundancy: 'None', clock: 'FOH console', sampleRate: '48 kHz' },
    Clear: { protocol: '', topology: '', redundancy: '', clock: '', sampleRate: '' },
  };

  const blank = () => ({ devices: [], split: '', splitNotes: '', routes: [], routingNotes: '', diagramFileId: null, network: { protocol: '', topology: '', redundancy: '', clock: '', sampleRate: '', notes: '' } });
  const norm = (gig) => {
    const p = (gig.patch ||= blank());
    p.devices ||= []; p.routes ||= []; p.network ||= {};
    return p;
  };
  const consLabel = (c) => `${c.role || 'Console'} console`;
  const key = (s) => String(s ?? '').trim().toLowerCase();

  /* ---------- flow layout: pure function of the gig ---------- */
  const NW = 190, NH = 46, COLX = [30, 330, 630], ROWGAP = 78, TOP = 30;
  const colOfName = (n, fb) => (/playback|stage|rack|stagebox/i.test(n) ? 0 : /console|foh|monitor|record|broadcast|truck|\bpa\b|processor|shout/i.test(n) ? 2 : fb);
  App.patchFlowLayout = (gig) => {
    const p = gig?.patch || {};
    const nodes = [], idx = {};
    const add = (label, col, aliases = []) => {
      const k = key(label);
      if (!k) return null;
      let n = idx[k];
      if (!n) { n = { id: k, label: String(label).trim(), col }; nodes.push(n); }
      [k, ...aliases.map(key).filter(Boolean)].forEach((a) => { idx[a] ??= n; });
      return n;
    };
    (p.devices || []).forEach((d) => add(d.name || d.model || d.type, d.type === 'Network' || d.type === 'Splitter' ? 1 : d.type === 'Console local I/O' ? 2 : 0));
    (gig?.audio?.consoles || []).forEach((c) => add(consLabel(c), 2, [c.role, (c.role || '') + ' desk', c.model]));
    const routes = (p.routes || []).filter((r) => key(r.source) && key(r.dest));
    const srcs = new Set(routes.map((r) => key(r.source))), dsts = new Set(routes.map((r) => key(r.dest)));
    routes.forEach((r) => {
      [r.source, r.dest].forEach((e) => {
        const k = key(e);
        if (!idx[k]) add(e, colOfName(String(e), dsts.has(k) && !srcs.has(k) ? 2 : srcs.has(k) && !dsts.has(k) ? 0 : 1));
      });
    });
    const row = [0, 0, 0];
    nodes.forEach((n) => { n.x = COLX[n.col]; n.y = TOP + row[n.col]++ * ROWGAP; });
    const edges = routes.map((r) => ({ from: idx[key(r.source)].id, to: idx[key(r.dest)].id, label: [r.connection, r.channels].filter(Boolean).join(' · ') }));
    return { nodes, edges };
  };

  const THEMES = {
    dark: { bg: '#11161d', node: '#1c2633', stroke: ['#16b8c4', '#e0a030', '#7c9cff'], text: '#e6edf3', edge: '#9fb0c3', fill: ['#1c2633', '#1c2633', '#1c2633'] },
    print: { bg: '#fff', node: '#fff', stroke: ['#000', '#000', '#000'], text: '#000', edge: '#000', fill: ['#fff', '#eee', '#d8d8d8'] },
  };
  const clip = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
  function flowSvg(gig, themeName) {
    const { nodes, edges } = App.patchFlowLayout(gig);
    if (!nodes.length) return null;
    const t = THEMES[themeName];
    const W = COLX[2] + NW + 30;
    const maxY = Math.max(...nodes.map((n) => n.y)) + NH;
    const H = maxY + 90;
    const by = {}; nodes.forEach((n) => (by[n.id] = n));
    const pairSeen = {};
    const mid = 'pf-arrow-' + themeName;
    const svg = S('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Signal flow diagram', 'font-family': 'Arial, Helvetica, sans-serif' },
      S('defs', {}, S('marker', { id: mid, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, S('path', { d: 'M0,0 L10,5 L0,10 z', fill: t.edge }))),
      S('rect', { x: 0, y: 0, width: W, height: H, fill: t.bg }));
    edges.forEach((e) => {
      const a = by[e.from], b = by[e.to];
      const pk = e.from + '>' + e.to, k = (pairSeen[pk] = (pairSeen[pk] ?? -1) + 1);
      const dy = k * 9;
      let x1, x2, d, lx;
      if (a.col === b.col) {
        x1 = a.x + NW; x2 = b.x + NW;
        const bx = x1 + 50 + k * 14;
        d = `M${x1},${a.y + NH / 2 + dy} C${bx},${a.y + NH / 2 + dy} ${bx},${b.y + NH / 2 + dy} ${x2},${b.y + NH / 2 + dy}`;
        lx = bx - 10;
      } else {
        const fwd = a.col < b.col;
        x1 = fwd ? a.x + NW : a.x; x2 = fwd ? b.x : b.x + NW;
        const mx = (x1 + x2) / 2;
        d = `M${x1},${a.y + NH / 2 + dy} C${mx},${a.y + NH / 2 + dy} ${mx},${b.y + NH / 2 + dy} ${x2},${b.y + NH / 2 + dy}`;
        lx = mx;
      }
      const ly = (a.y + b.y) / 2 + NH / 2 + dy;
      svg.append(S('path', { d, fill: 'none', stroke: t.edge, 'stroke-width': 1.5, 'marker-end': `url(#${mid})` }));
      if (e.label) svg.append(S('text', { x: lx, y: ly - 3, 'text-anchor': 'middle', 'font-size': 11, fill: t.text, stroke: t.bg, 'stroke-width': 3, style: 'paint-order:stroke' }, clip(e.label, 34)));
    });
    nodes.forEach((n) => svg.append(
      S('rect', { x: n.x, y: n.y, width: NW, height: NH, rx: 6, fill: t.fill[n.col], stroke: t.stroke[n.col], 'stroke-width': 2 }),
      S('text', { x: n.x + NW / 2, y: n.y + NH / 2 + 4, 'text-anchor': 'middle', 'font-size': 13, fill: t.text }, clip(n.label, 26))));
    // legend
    const ly = maxY + 36;
    ['Stage / sources', 'Network & splitters', 'Consoles & destinations'].forEach((lbl, i) => svg.append(
      S('rect', { x: COLX[i], y: ly, width: 16, height: 16, rx: 3, fill: t.fill[i], stroke: t.stroke[i], 'stroke-width': 2 }),
      S('text', { x: COLX[i] + 24, y: ly + 12, 'font-size': 12, fill: t.text }, lbl)));
    svg.append(
      S('line', { x1: COLX[0], y1: ly + 38, x2: COLX[0] + 40, y2: ly + 38, stroke: t.edge, 'stroke-width': 1.5, 'marker-end': `url(#${mid})` }),
      S('text', { x: COLX[0] + 50, y: ly + 42, 'font-size': 12, fill: t.text }, 'Signal route (connection · channels)'));
    return svg;
  }

  /* ---------- tabs ---------- */
  const qa = (...btns) => h('div', { class: 'qa' }, btns);

  function devicesTab(el, gig) {
    const p = norm(gig);
    let tbl;
    const addDev = (o) => { p.devices.push({ id: App.uid(), type: 'Stagebox', name: '', model: '', ins: '', outs: '', location: '', connection: '', provider: 'Local', notes: '', ...o }); App.save(); tbl.refresh(); };
    const quick = [
      ['+ Stagebox', { type: 'Stagebox', name: 'Stagebox' }],
      ['+ Network (Dante)', { type: 'Network', name: 'Dante network', connection: 'Dante primary/secondary' }],
      ['+ Network (MADI)', { type: 'Network', name: 'MADI network', connection: 'MADI optical' }],
      ['+ Console local I/O', { type: 'Console local I/O', name: 'FOH local I/O', location: 'FOH' }],
      ['+ Splitter', { type: 'Splitter', name: 'Splitter', location: 'Stage left' }],
    ].map(([l, o]) => h('button', { onclick: () => addDev(o) }, l));
    tbl = App.table(p.devices, [
      { key: 'type', label: 'Type', type: 'select', options: TYPES, width: '130px' },
      { key: 'name', label: 'Name', placeholder: 'SD-Rack A' },
      { key: 'model', label: 'Model', list: MODELS },
      { key: 'ins', label: 'Inputs', type: 'number', width: '70px' },
      { key: 'outs', label: 'Outputs', type: 'number', width: '70px' },
      { key: 'location', label: 'Location', list: LOCS },
      { key: 'connection', label: 'Connection', list: CONNS },
      { key: 'provider', label: 'Provided by', type: 'provider', width: '100px' },
      { key: 'notes', label: 'Notes' },
    ], { newRow: () => ({ type: 'Stagebox' }), addLabel: 'Add device', empty: 'No devices yet. Use a quick-add button or Add device.', extraButtons: quick });
    el.append(App.card('I/O devices', 'Stageboxes, network gear, splitters and console local I/O.', tbl),
      App.card('Input split', null, App.grid(
        App.field(p, 'split', { label: 'Input split', type: 'select', options: SPLITS }),
        App.field(p, 'splitNotes', { label: 'Split notes', type: 'textarea' }))));
  }

  function routesTab(el, gig) {
    const p = norm(gig);
    const ends = [...new Set([...p.devices.map((d) => d.name), ...(gig.audio?.consoles || []).map(consLabel), ...COMMON_ENDS].filter(Boolean))];
    let tbl;
    const mk = (src, dst, purpose, connection = '') => () => { p.routes.push({ id: App.uid(), source: src, connection, dest: dst, channels: '', purpose }); App.save(); tbl.refresh(); };
    const quick = [
      ['Playback → FOH', 'Playback rig', 'FOH console', 'Playback to FOH'],
      ['Playback → Monitor', 'Playback rig', 'Monitor console', 'Playback to monitors'],
      ['FOH → Monitor', 'FOH console', 'Monitor console', 'FOH mix / feeds to monitors'],
      ['Monitor → FOH shout', 'Monitor console', 'FOH console', 'Shout / talkback'],
      ['FOH → Recorder', 'FOH console', 'Recorder', 'Multitrack record'],
      ['FOH → Broadcast', 'FOH console', 'Broadcast truck', 'Broadcast feed'],
      ['FOH → PA', 'FOH console', 'PA processor', 'Main PA feed'],
    ].map(([l, s, d, pu]) => h('button', { onclick: mk(s, d, pu) }, l));
    tbl = App.table(p.routes, [
      { key: 'source', label: 'Source', list: ends },
      { key: 'connection', label: 'Connection', list: CONNS },
      { key: 'dest', label: 'Destination', list: ends },
      { key: 'channels', label: 'Channels', placeholder: '1-64' },
      { key: 'purpose', label: 'Purpose' },
    ], { addLabel: 'Add route', empty: 'No routes yet.', extraButtons: quick });
    el.append(App.card('Signal routing & patch', 'Who feeds what, over which connection.', tbl),
      App.card(null, null, App.field(p, 'routingNotes', { label: 'Routing notes', type: 'textarea' })));
  }

  function diagramTab(el, gig) {
    const p = norm(gig);
    const box = h('div', { class: 'flow' }, flowSvg(gig, 'dark') || h('p', { class: 'muted' }, 'Add devices or routes to see the diagram.'));
    const holder = h('div', {});
    const show = async () => {
      holder.replaceChildren();
      const id = p.diagramFileId;
      if (!id) return;
      const blob = await App.files.get(id), url = await App.files.url(id);
      if (!url || !blob) return holder.append(h('p', { class: 'muted' }, 'Uploaded file is missing.'));
      holder.append(h('div', { class: 'diag-row' },
        /^image\//.test(blob.type) ? h('img', { class: 'diag', src: url, alt: 'Uploaded signal flow diagram' }) : h('a', { href: url, target: '_blank', rel: 'noopener' }, blob.name || 'Open uploaded diagram'),
        h('button', { class: 'danger', onclick: async () => { await App.files.del(id); p.diagramFileId = null; App.save(); show(); } }, 'Remove')));
    };
    el.append(
      App.card('Signal flow diagram', 'Drawn automatically from the devices, consoles and routes. Stage on the left, consoles and destinations on the right.', box),
      App.card('Hand-made diagram (optional)', 'Upload your own drawing as well.',
        App.upload({ label: 'Upload diagram', accept: 'image/*,.pdf', onFile: async (id) => { if (p.diagramFileId) await App.files.del(p.diagramFileId); p.diagramFileId = id; App.save(); show(); } }), holder));
    show();
  }

  function networkTab(el, gig) {
    const n = norm(gig).network;
    el.append(App.card('Network audio & clocking', 'Pick a preset, then adjust.',
      qa(...Object.entries(PRESETS).map(([l, v]) => h('button', { class: l === 'Clear' ? 'danger' : null, onclick: () => { Object.assign(n, v); App.save(); App.rerender(); } }, l))),
      App.grid(
        App.field(n, 'protocol', { label: 'Protocol', type: 'select', options: PROTOCOLS }),
        App.field(n, 'topology', { label: 'Topology', type: 'select', options: TOPOS }),
        App.field(n, 'redundancy', { label: 'Redundancy', type: 'select', options: REDUND }),
        App.field(n, 'clock', { label: 'Clock source', type: 'select', options: CLOCKS }),
        App.field(n, 'sampleRate', { label: 'Sample rate', type: 'select', options: RATES }),
        App.field(n, 'notes', { label: 'Notes', type: 'textarea' }))));
  }

  /* ---------- print ---------- */
  const ptable = (heads, rows) => `<table class="p-table"><thead><tr>${heads.map((x) => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

  App.page({
    id: 'patch', title: 'Patch & Network', order: 30, key: 'patch', printTitle: 'Patch & Network',
    defaults: blank,
    festival() {
      const rack = (n) => ({ id: App.uid(), type: 'Stagebox', name: `SD-Rack ${n}`, model: 'DiGiCo SD-Rack', ins: 56, outs: 24, location: 'Stage left', connection: 'Optic', provider: 'Local', notes: n === 'A' ? 'Primary rack, optic loop' : 'Second rack, optic loop' });
      const route = (source, connection, dest, channels, purpose) => ({ id: App.uid(), source, connection, dest, channels, purpose });
      return {
        devices: [
          rack('A'), rack('B'),
          { id: App.uid(), type: 'Network', name: 'Dante network', model: '', ins: '', outs: '', location: 'FOH', connection: 'Dante primary/secondary', provider: 'Local', notes: 'Playback and record' },
        ],
        split: 'Gain sharing', splitNotes: 'FOH owns gain; monitor console receives shared preamp gain over the optic loop.',
        routes: [
          route('SD-Rack A', 'Optic', 'FOH console', '1-56', 'Stage inputs to FOH'),
          route('SD-Rack B', 'Optic', 'Monitor console', '1-56', 'Stage inputs to monitors'),
          route('Playback rig', 'Dante primary/secondary', 'FOH console', '1-32', 'Playback to FOH'),
          route('FOH console', 'MADI optical', 'Broadcast truck', '1-64', 'Broadcast feed'),
          route('FOH console', 'Dante primary/secondary', 'Recorder', '1-64', 'Multitrack record'),
          route('Shout system', 'Analog multicore', 'Monitor console', '1-2', 'Shout / talkback'),
        ],
        routingNotes: '', diagramFileId: null,
        network: { ...PRESETS['Redundant Dante'], clock: 'FOH console', notes: 'Primary and secondary on separate switches.' },
      };
    },
    render(el, gig) {
      norm(gig);
      el.append(App.tabs([
        { id: 'devices', label: 'I/O devices', render: (e) => devicesTab(e, gig) },
        { id: 'routes', label: 'Signal routing & patch', render: (e) => routesTab(e, gig) },
        { id: 'diagram', label: 'Signal flow diagram', render: (e) => diagramTab(e, gig) },
        { id: 'network', label: 'Network audio & clocking', render: (e) => networkTab(e, gig) },
      ], 'patch'));
    },
    print(gig) {
      const p = gig.patch || {};
      const out = [];
      const devs = (p.devices || []);
      if (devs.length) out.push('<h3>I/O devices</h3>' + ptable(['Type', 'Name', 'Model', 'In', 'Out', 'Location', 'Connection', 'Provided by', 'Notes'], devs.map((d) => [d.type, d.name, d.model, d.ins, d.outs, d.location, d.connection, d.provider, d.notes])));
      if (p.split || p.splitNotes) out.push('<h3>Input split</h3>' + ptable(['Split', 'Notes'], [[p.split, p.splitNotes]]));
      const routes = p.routes || [];
      if (routes.length) out.push('<h3>Signal routing</h3>' + ptable(['Source', 'Connection', 'Destination', 'Channels', 'Purpose'], routes.map((r) => [r.source, r.connection, r.dest, r.channels, r.purpose])));
      if (p.routingNotes) out.push(`<p>${esc(p.routingNotes)}</p>`);
      const svg = flowSvg(gig, 'print');
      if (svg) out.push('<h3>Signal flow</h3>' + svg.outerHTML);
      if (p.diagramFileId) out.push('<p>Uploaded diagram attached separately.</p>');
      const n = p.network || {};
      const nrows = [['Protocol', n.protocol], ['Topology', n.topology], ['Redundancy', n.redundancy], ['Clock source', n.clock], ['Sample rate', n.sampleRate], ['Notes', n.notes]].filter((r) => r[1]);
      if (nrows.length) out.push('<h3>Network audio & clocking</h3>' + ptable(['Setting', 'Value'], nrows));
      return out.join('\n');
    },
    equipment(gig) {
      return (gig.patch?.devices || []).map((d) => ({
        cat: 'Stageboxes / Network',
        item: [d.name, d.model].filter(Boolean).join(' - ') || d.type || 'Device',
        qty: 1,
        notes: [d.location, d.connection, d.ins || d.outs ? `${d.ins || 0} in / ${d.outs || 0} out` : '', d.notes].filter(Boolean).join('; '),
        provider: d.provider || 'Local',
      }));
    },
  });
})();
