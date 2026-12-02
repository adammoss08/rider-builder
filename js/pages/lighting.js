'use strict';
App.css(`
.pg-lighting .qp{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.pg-lighting .count{margin:8px 0;font-weight:600;color:var(--accent)}
.pg-lighting .checks{display:flex;flex-wrap:wrap;gap:14px;margin:8px 0}
.pg-lighting .flist{list-style:none;padding:0;margin:8px 0}
.pg-lighting .flist li{display:flex;gap:8px;align-items:center;margin:4px 0}
`);
(() => {
  const h = App.h;
  const TYPES = ['Spot', 'Wash', 'Beam', 'Hybrid', 'Profile/Ellipsoidal', 'Fresnel', 'PAR (conventional)', 'LED PAR', 'Cyc/Flood', 'Follow spot', 'Strobe', 'Blinder', 'Pixel batten', 'LED bar', 'Hazer', 'Smoke/Fogger', 'Low fog'];
  const MODELS = {
    'Spot': ['Robe BMFL Spot', 'Robe MegaPointe', 'Ayrton Perseo Profile', 'Martin MAC Ultra Performance', 'Claypaky Mythos 2', 'Vari-Lite VL3500 Spot'],
    'Wash': ['Martin MAC Aura XB', 'Robe Robin Tetra2', 'Ayrton Domino Wash', 'GLP impression X4', 'Robe Robin LEDWash 600', 'Claypaky Scenius Wash'],
    'Beam': ['Clay Paky Sharpy', 'Robe MegaPointe', 'Robe Pointe', 'Claypaky Sharpy Plus', 'Martin MAC Viper Performance'],
    'Hybrid': ['Robe MegaPointe', 'Claypaky Mythos 2', 'Robe Pointe', 'Ayrton Diablo'],
    'Profile/Ellipsoidal': ['ETC Source Four 19°', 'ETC Source Four 26°', 'ETC Source Four 36°', 'ETC Source Four LED Series 3', 'Robert Juliat 614SX'],
    'Fresnel': ['ETC Source Four Fresnel', 'Selecon Rama 1.2k', 'Strand Cantata 1.2k', 'Robert Juliat Dalis'],
    'PAR (conventional)': ['PAR64 CP62', 'PAR64 CP61', 'PAR56', 'ETC Source Four PAR'],
    'LED PAR': ['Chroma-Q Color Force II 72', 'Chauvet COLORado Solo Batten', 'ETC ColorSource PAR', 'Martin RUSH PAR 2 RGBW'],
    'Cyc/Flood': ['Chroma-Q Color Force II 72', 'ARRI SkyPanel S60-C', 'Elation Cuepix Panel', 'ETC Source Four Cyc'],
    'Follow spot': ['Robert Juliat Lancelot', 'Robert Juliat Ivanhoe', 'Robert Juliat Cyrano', 'Robert Juliat Korrigan', 'Lycian 1293 Followspot'],
    'Strobe': ['Martin Atomic 3000 DMX', 'Martin Atomic 3000 LED', 'Chauvet Strike 4', 'Claypaky Sharpy Plus'],
    'Blinder': ['Chauvet Color Strike M', 'Generic 4-lamp DWE blinder', 'GLP impression X4 Bar', 'Martin Atomic 3000 LED'],
    'Pixel batten': ['Robe Spiider', 'GLP JDC1', 'Elation Cuepix Batten', 'Chroma-Q Color Force II 12'],
    'LED bar': ['GLP impression X4 Bar 20', 'Chroma-Q Color Force II 12', 'Chauvet COLORado Batten', 'Elation SixBar'],
    'Hazer': ['MDG ATMe', 'MDG theONE', 'Look Solutions Unique 2.1', 'Martin Jem Hazer', 'Antari HZ-500'],
    'Smoke/Fogger': ['Look Solutions Viper NT', 'Martin Magnum 2500 HZ', 'Antari Z-3000', 'Jem Glaciator'],
    'Low fog': ['Look Solutions Cumulus', 'Look Solutions Viper Deluxe + chiller', 'Antari ICE-101', 'Martin Glaciator X-Stream'],
  };
  const ALL_MODELS = [...new Set([...App.gearList('fixtures'), ...Object.values(MODELS).flat()])];
  // fixture type -> catalogue kind pattern; unmatched types fall back to all fixtures
  const KIND = { 'Spot': /Spot/, 'Wash': /Wash/, 'Beam': /Beam/, 'Hybrid': /Hybrid/, 'Profile/Ellipsoidal': /Profile|Ellipsoidal/, 'Fresnel': /Fresnel/, 'PAR (conventional)': /PAR/, 'LED PAR': /LED PAR/, 'Cyc/Flood': /Cyc|flood/i, 'Follow spot': /Follow/, 'Strobe': /Strobe/, 'Blinder': /Blinder/, 'Pixel batten': /Pixel|bar/i, 'LED bar': /Pixel|bar/i };
  for (const t of Object.keys(MODELS)) {
    const extra = t === 'Hazer' ? App.gearList('atmos', (r) => /Hazer/.test(r.kind)) : t === 'Smoke/Fogger' ? App.gearList('atmos', (r) => /Fogger|CO2/.test(r.kind))
      : t === 'Low fog' ? App.gearList('atmos', (r) => /Low fog/.test(r.kind)) : App.gearList('fixtures', (r) => KIND[t]?.test(r.kind));
    MODELS[t] = [...new Set([...extra, ...MODELS[t]])];
  }
  const LX_CONTROL = App.gearList('lxControl');
  const POSITIONS = ['Front truss', 'Mid truss', 'Back truss', 'Floor', 'Side booms', 'FOH truss', 'Towers'];
  const CONSOLES = ['grandMA3 full-size', 'grandMA3 light', 'grandMA2 full', 'Avolites Sapphire Touch', 'Avolites Diamond 9', 'ETC Eos Apex', 'Hog 4', 'ChamSys MagicQ MQ500M', 'No preference'];
  const LX_CONSOLES = [...new Set([...App.gearList('lxConsoles'), ...CONSOLES.filter((c) => c !== 'No preference')])];
  const HAZE = ['Haze', 'Fog', 'Low fog', 'None'];
  const FLUID = ['Water-based', 'Oil-based', 'Glycol', 'Other'];
  const row = (type, model, qty, position, notes = '') => ({ id: App.uid(), type, model, qty, position, notes });

  const defaults = () => ({
    provider: 'Local', console: '', altConsoles: '', showFile: '', consoleNotes: '', fixtures: [],
    haze: { type: '', fluid: '', notes: '' },
    rig: { trim: '', trusses: '', motors: '', points: '', rigNotes: '', power: '', distro: '', powerNotes: '', universes: '', nodes: '', protocols: [], wirelessDmx: false, houseLights: false, timecode: false, isolation: false, controlNotes: '' },
    crew: { runBy: '', followspots: '', spotOps: '', spotModel: '', spotPosition: '', techs: '', programming: '', strobe: false, laser: false, haze: false, fireIsolation: false, safetyNotes: '' },
    files: [], notes: '',
  });
  const festival = () => {
    const d = defaults();
    Object.assign(d, {
      provider: 'Venue', console: 'grandMA3 full-size', altConsoles: 'grandMA3 light, grandMA2 full (with show file conversion time agreed in advance)',
      showFile: 'grandMA3 latest stable release; show file supplied by touring LD', consoleNotes: 'Console at FOH with a clear sight line to the stage. Network session with an MA NPU or onPC backup.',
      notes: 'House lights and work lights to be controllable from FOH.',
    });
    d.fixtures = [
      row('Spot', 'Robe BMFL Spot', 12, 'Mid truss'), row('Hybrid', 'Robe MegaPointe', 20, 'Back truss'),
      row('Beam', 'Clay Paky Sharpy', 16, 'Floor'), row('Wash', 'Martin MAC Aura XB', 12, 'Front truss'),
      row('Strobe', 'Martin Atomic 3000 DMX', 6, 'Mid truss'), row('Cyc/Flood', 'Chroma-Q Color Force II 72', 8, 'Floor', 'Upstage cyc wash'),
      row('Follow spot', 'Robert Juliat Lancelot', 2, 'Towers', 'Operators supplied'), row('Blinder', 'Generic 4-lamp DWE blinder', 4, 'Front truss'),
      row('Hazer', 'MDG ATMe', 2, 'Floor', 'Water-based'),
    ];
    d.haze = { type: 'Haze', fluid: 'Water-based', notes: 'Hazers on stage left and right; DMX controlled from the console.' };
    Object.assign(d.rig, { trim: '9 m to underside of truss', trusses: 'Front, mid and back trusses', motors: 'Motors and hoists by venue', points: 'Rigging points per venue rigging plan', power: '3-phase 63A', distro: 'Stage left', universes: 4, nodes: '2 x sACN node, with splitters on each truss', protocols: ['sACN'], timecode: true, isolation: true, controlNotes: 'Timecode from the playback rig to FOH.' });
    Object.assign(d.crew, { runBy: 'Own LD', followspots: 2, spotOps: 2, spotModel: 'Robert Juliat Lancelot', spotPosition: 'Towers', techs: 2, programming: '2 hours focus, 1 hour programming', strobe: true, haze: true, fireIsolation: true, safetyNotes: 'Strobe warning at the doors. Smoke detectors isolated under supervision.' });
    return d;
  };

  const fixtureTotals = (L) => `${L.fixtures.reduce((n, f) => n + (Number(f.qty) || 0), 0)} units · ${new Set(L.fixtures.map((f) => f.type || f.model).filter(Boolean)).size} types`;

  function render(el, gig) {
    const L = gig.lighting;
    const D = defaults();
    for (const k of Object.keys(D)) L[k] ??= D[k];
    for (const k of ['haze', 'rig', 'crew']) L[k] = { ...D[k], ...L[k] };
    if (!Array.isArray(L.rig.protocols)) L.rig.protocols = [];

    el.append(App.tabs([
      { id: 'console', label: 'Console', render(p) {
        p.append(App.card('Quick pick', null, h('div', { class: 'qp' }, CONSOLES.map((c) => h('button', { onclick: () => { L.console = c; App.save(); App.rerender(); } }, c)))),
          App.card('Console', null, App.grid(
            App.field(L, 'console', { label: 'Console', list: LX_CONSOLES }),
            App.field(L, 'altConsoles', { label: 'Accepted alternatives' }),
            App.field(L, 'showFile', { label: 'Software / show-file version' }),
            App.field(L, 'provider', { label: 'Package provided by', type: 'provider' }),
            App.field(L, 'consoleNotes', { label: 'Console notes', type: 'textarea' }))));
      } },
      { id: 'fixtures', label: 'Fixtures', render(p) {
        const count = h('div', { class: 'count' }, fixtureTotals(L));
        const upd = () => (count.textContent = fixtureTotals(L));
        const tbl = App.table(L.fixtures, [
          { key: 'type', label: 'Type', type: 'select', options: TYPES, width: '15%', render: (r, refresh) => App.control(r, 'type', { type: 'select', options: TYPES, aria: 'Type', onChange: () => { refresh(); upd(); } }) },
          { key: 'model', label: 'Model', render: (r) => App.control(r, 'model', { list: MODELS[r.type] || ALL_MODELS, aria: 'Model' }) },
          { key: 'qty', label: 'Qty', type: 'number', min: 0, width: '70px' },
          { key: 'position', label: 'Position', list: POSITIONS },
          { key: 'notes', label: 'Notes' },
        ], { newRow: () => ({ type: '', model: '', qty: 1, position: '', notes: '' }), addLabel: 'Add custom fixture', onChange: upd, onCell: upd, empty: 'No fixtures yet. Use the quick add buttons.' });
        p.append(App.card('Quick add', 'Adds one row of that type. Pick a model in the table.', h('div', { class: 'qp' }, TYPES.map((t) => h('button', { onclick: () => { L.fixtures.push(row(t, '', 1, '')); App.save(); tbl.refresh(); upd(); } }, '+ ' + t)))),
          App.card('Fixtures', null, count, tbl));
      } },
      { id: 'haze', label: 'Haze & atmospherics', render(p) {
        p.append(App.card('Haze & atmospherics', null, App.grid(
          App.field(L.haze, 'type', { label: 'Haze type', type: 'select', options: HAZE }),
          App.field(L.haze, 'fluid', { label: 'Fluid', type: 'select', options: FLUID }),
          App.field(L.haze, 'notes', { label: 'Notes', type: 'textarea' }))));
      } },
      { id: 'rig', label: 'Rig requirements', render(p) {
        const R = L.rig;
        const proto = ['DMX512', 'Art-Net', 'sACN'].map((n) => h('label', { class: 'toggle' },
          h('input', { type: 'checkbox', checked: R.protocols.includes(n), onchange: (e) => { R.protocols = R.protocols.filter((x) => x !== n); if (e.target.checked) R.protocols.push(n); App.save(); } }),
          h('span', { class: 'sw', 'aria-hidden': 'true' }), h('span', {}, n)));
        p.append(
          App.card('Rigging', null, App.grid(App.field(R, 'trim', { label: 'Trim height' }), App.field(R, 'trusses', { label: 'Trusses' }), App.field(R, 'motors', { label: 'Motors / hoists' }), App.field(R, 'points', { label: 'Rigging points' }), App.field(R, 'rigNotes', { label: 'Rigging notes', type: 'textarea' }))),
          App.card('Power', null, App.grid(App.field(R, 'power', { label: 'Supply', placeholder: 'e.g. 3-phase 63A' }), App.field(R, 'distro', { label: 'Distro position' }), App.field(R, 'powerNotes', { label: 'Power notes', type: 'textarea' }))),
          App.card('Control & DMX', null, App.grid(App.field(R, 'universes', { label: 'Universes', type: 'number' }), App.field(R, 'nodes', { label: 'Nodes / splitters', list: LX_CONTROL })),
            h('div', { class: 'checks' }, proto, App.toggle(R, 'wirelessDmx', 'Wireless DMX'), App.toggle(R, 'houseLights', 'House light control'), App.toggle(R, 'timecode', 'Timecode at FOH'), App.toggle(R, 'isolation', 'Fire alarm / smoke detector isolation')),
            App.grid(App.field(R, 'controlNotes', { label: 'Control notes', type: 'textarea' }))));
      } },
      { id: 'crew', label: 'Crew & safety', render(p) {
        const C = L.crew;
        p.append(
          App.card('Crew', null, App.grid(
            App.field(C, 'runBy', { label: 'Show run by', type: 'select', options: ['Own LD', 'House LD'] }),
            App.field(C, 'followspots', { label: 'Followspots (qty)', type: 'number' }), App.field(C, 'spotOps', { label: 'Spot operators', type: 'number' }),
            App.field(C, 'spotModel', { label: 'Followspot model', list: MODELS['Follow spot'] }), App.field(C, 'spotPosition', { label: 'Followspot position', list: POSITIONS }),
            App.field(C, 'techs', { label: 'Lighting techs', type: 'number' }), App.field(C, 'programming', { label: 'Focus & programming time' }))),
          App.card('Safety', null, h('div', { class: 'checks' }, App.toggle(C, 'strobe', 'Strobe in use'), App.toggle(C, 'laser', 'Laser in use'), App.toggle(C, 'haze', 'Haze in use'), App.toggle(C, 'fireIsolation', 'Fire isolation required')),
            App.grid(App.field(C, 'safetyNotes', { label: 'Safety notes', type: 'textarea' }))));
      } },
      { id: 'files', label: 'Plot & files', render(p) {
        const list = h('ul', { class: 'flist' });
        const draw = () => list.replaceChildren(...L.files.map((f) => h('li', {},
          h('span', {}, `${f.name} (${Math.round((f.size || 0) / 1024)} KB)`),
          h('button', { onclick: async () => { const u = await App.files.url(f.fileId); if (!u) return alert('File not found.'); const a = h('a', { href: u, download: f.name }); document.body.append(a); a.click(); a.remove(); } }, 'Download'),
          h('button', { class: 'danger', onclick: async () => { await App.files.del(f.fileId); L.files.splice(L.files.indexOf(f), 1); App.save(); draw(); } }, 'Remove'))));
        draw();
        p.append(App.card('Plot & files', 'Light plot, show file, Vectorworks, WYSIWYG or PDF.',
          App.upload({ label: 'Upload plot or file', accept: '.ma3,.show,.xml,.vwx,.wyg,.c2p,.c2s,.pdf,.dwg,.dxf,.svg,.png,.jpg,.zip', maxMB: 25, onFile: (id, file) => { L.files.push({ id: App.uid(), name: file.name, size: file.size, fileId: id }); App.save(); draw(); } }),
          list), App.card(null, null, App.grid(App.field(L, 'notes', { label: 'Additional notes', type: 'textarea' }))));
      } },
    ], 'lighting'));
  }

  const yn = (b) => (b ? 'Yes' : 'No');
  const kv = (pairs) => {
    const rows = pairs.filter(([, v]) => v !== '' && v != null && v !== false).map(([k, v]) => `<tr><th>${App.esc(k)}</th><td>${App.esc(v === true ? 'Yes' : v)}</td></tr>`);
    return rows.length ? `<table class="p-table">${rows.join('')}</table>` : '';
  };
  function print(gig) {
    const L = gig.lighting;
    if (!L) return '';
    const R = L.rig || {}, C = L.crew || {}, Z = L.haze || {};
    const fx = (L.fixtures || []).filter((f) => f.model || f.type);
    let out = '';
    const cons = kv([['Console', L.console], ['Alternatives', L.altConsoles], ['Software / show file', L.showFile], ['Provided by', L.provider], ['Notes', L.consoleNotes]]);
    if (cons) out += `<h3>Console</h3>${cons}`;
    if (fx.length) out += `<h3>Fixtures (${App.esc(fixtureTotals({ fixtures: fx }))})</h3><table class="p-table"><tr><th>Type</th><th>Model</th><th>Qty</th><th>Position</th><th>Notes</th></tr>${fx.map((f) => `<tr><td>${App.esc(f.type)}</td><td>${App.esc(f.model)}</td><td>${App.esc(f.qty)}</td><td>${App.esc(f.position)}</td><td>${App.esc(f.notes)}</td></tr>`).join('')}</table>`;
    const haze = kv([['Type', Z.type], ['Fluid', Z.fluid], ['Notes', Z.notes]]);
    if (haze) out += `<h3>Haze &amp; atmospherics</h3>${haze}`;
    const rig = kv([['Trim height', R.trim], ['Trusses', R.trusses], ['Motors / hoists', R.motors], ['Rigging points', R.points], ['Rigging notes', R.rigNotes], ['Power supply', R.power], ['Distro position', R.distro], ['Power notes', R.powerNotes], ['Universes', R.universes], ['Nodes / splitters', R.nodes], ['Protocols', (R.protocols || []).join(', ')], ['Wireless DMX', R.wirelessDmx], ['House light control', R.houseLights], ['Timecode at FOH', R.timecode], ['Fire alarm / smoke detector isolation', R.isolation], ['Control notes', R.controlNotes]]);
    if (rig) out += `<h3>Rig requirements</h3>${rig}`;
    const crew = kv([['Show run by', C.runBy], ['Followspots', C.followspots], ['Spot operators', C.spotOps], ['Followspot model', C.spotModel], ['Followspot position', C.spotPosition], ['Lighting techs', C.techs], ['Focus & programming', C.programming], ['Strobe', C.strobe], ['Laser', C.laser], ['Haze in use', C.haze], ['Fire isolation', C.fireIsolation], ['Safety notes', C.safetyNotes]]);
    if (crew) out += `<h3>Crew &amp; safety</h3>${crew}`;
    if ((L.files || []).length) out += `<h3>Attached files</h3><table class="p-table">${L.files.map((f) => `<tr><td>${App.esc(f.name)}</td></tr>`).join('')}</table>`;
    if (L.notes) out += `<h3>Additional notes</h3><p>${App.esc(L.notes)}</p>`;
    return out;
  }

  function equipment(gig) {
    const L = gig.lighting;
    if (!L) return [];
    const hz = L.haze?.type && L.haze.type !== 'None' && !(L.fixtures || []).some((f) => /Hazer|Smoke|fog/i.test(f.type)) ? [{ cat: 'Lighting', item: `${L.haze.type} machine`, qty: 1, notes: L.haze.fluid || '', provider: L.provider || 'Local' }] : [];
    return hz.concat((L.fixtures || []).filter((f) => f.model || f.type).map((f) => ({
      cat: 'Lighting', item: [f.type, f.model].filter(Boolean).join(' – '), qty: f.qty, notes: [f.position, f.notes].filter(Boolean).join('; '), provider: L.provider || 'Local',
    })));
  }

  App.page({ id: 'lighting', title: 'Lighting', order: 60, key: 'lighting', defaults, festival, render, print, printTitle: 'Lighting', equipment });
})();
