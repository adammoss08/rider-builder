'use strict';
// Audio page: input list, output list, consoles, RF. See SPEC.md.
App.css(`
.pg-audio .au-bar{display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin:0 0 10px}
.pg-audio .au-count{margin-left:auto;font-weight:600}
.pg-audio .au-card-head{display:flex;justify-content:space-between;align-items:center;gap:10px}
.pg-audio .au-sub{margin:16px 0 6px;font-size:15px}
.pg-audio .tbl input:not([type=checkbox]){min-width:80px}
`);

const AU_GROUPS = ['Drums', 'Percussion', 'Bass', 'Guitar', 'Keys', 'Brass', 'Strings', 'Vocals', 'Backing vocals', 'Playback', 'DJ', 'Talkback', 'Ambience', 'Other'];
const AU_RULES = [ // first match wins; order matters (e.g. Gtr before Lead, Backing before Vocals)
  ['Talkback', /\b(talkback|tb)\b/],
  ['DJ', /\bdj\b/],
  ['Backing vocals', /\b(bv\d*|backing|bvox)/],
  ['Drums', /\b(kick|snare|toms?|hi-?hats?|hat|oh|overheads?|ride|cymbals?)\b|\bfloor\b/],
  ['Playback', /\b(tracks?|playback|click|pb|laptop)\b/],
  ['Bass', /\bbass/],
  ['Guitar', /\b(gtr|guitars?)/],
  ['Keys', /\b(keys?|piano|synth|organ|rhodes)/],
  ['Percussion', /\b(perc|conga|bongo|shaker|cajon)/],
  ['Brass', /\b(tpt|sax|trom|horn|brass)/],
  ['Strings', /\b(violin|viola|cello|strings?)\b/],
  ['Vocals', /\b(vox|vocals?|lead)\b/],
  ['Ambience', /\b(ambient|aud|crowd)/],
];
// Pure: instrument name -> group ('' for blank name).
App.audioCategorise = (name) => {
  const n = String(name ?? '').trim().toLowerCase();
  if (!n) return '';
  return (AU_RULES.find(([, re]) => re.test(n)) || [])[0] || 'Other';
};

const AU_MICS = ['SM58', 'SM57', 'Beta 58A', 'Beta 52A', 'Beta 91A', 'Beta 57A', 'Beta 98', 'Beta 181', 'KSM9', 'KSM32', 'KSM137', 'KSM8', 'SM7B', 'SM81', 'SM94', 'e604', 'e904', 'e906', 'e935', 'e945', 'e965', 'e609', 'MD421', 'MD441', 'KM184', 'KM185', 'KMS105', 'C414', 'C451', 'C451B', 'C214', 'AT4050', 'AT4040', 'AT2020', 'AE2300', 'D112', 'D6', 'D12', 'i5', 'RE20', 'RE320', 'M88', 'M201', 'U87', 'Radial J48', 'Radial JDI', 'Radial ProD2', 'Radial J33', 'BSS AR-133', 'BSS AR-116', 'Klark Teknik DN100', 'Countryman Type 85', 'Countryman E6', 'DPA 4099', 'DPA 4061', 'DPA 4060', 'DPA d:vote', 'Line out', 'Stereo DI'];
const AU_STANDS = ['None', 'Short boom', 'Tall boom', 'Short straight', 'Tall straight', 'Clip', 'Drum clamp', 'Table stand', 'Gooseneck'];
const AU_WIRELESS = ['Wired', 'Axient Digital ADX2', 'ULXD2/B58', 'ULXD2/KSM9', 'SLXD2', 'Sennheiser EW-DX 835', 'Sennheiser 6000 SKM', 'Sennheiser 6000 SK + lav', 'Beltpack + lav', 'Beltpack + headset', 'Beltpack + instrument cable'];
const AU_OUT_TYPES = ['Wedge', 'Mono IEM', 'Stereo IEM', 'Sidefill', 'Drum fill', 'Sub', 'Drum sub', 'Playback', 'Record', 'Broadcast', 'Matrix/Delay', 'Front fill', 'Other'];
const AU_OUT_EQUIP = ['d&b M4', 'd&b M2', 'd&b B22-SUB', 'L-Acoustics X15 HiQ', 'L-Acoustics A15', 'L-Acoustics X12', 'Meyer MJF-212A', 'Meyer USW-112P', 'Shure PSM1000', 'Shure Axient PSM', 'Shure PSM300', 'Sennheiser 2000 IEM', 'Sennheiser EW IEM G4', 'Wired IEM / hardwire pack', 'Tape op / recorder'];
const AU_CONSOLES = {
  DiGiCo: ['Quantum 7', 'Quantum 338', 'Quantum 225', 'Quantum 852', 'SD7', 'SD12', 'SD9', 'SD10', 'S31'],
  Yamaha: ['Rivage PM10', 'Rivage PM7', 'Rivage PM5', 'CL5', 'CL3', 'QL5', 'QL1', 'DM7', 'TF5'],
  Avid: ['S6L-48D', 'S6L-32D', 'S6L-24C', 'VENUE | Profile', 'VENUE | S3L-X'],
  'Allen & Heath': ['dLive S7000', 'dLive S5000', 'dLive C3500', 'Avantis', 'SQ-7', 'SQ-5'],
  Midas: ['PRO X', 'PRO2', 'PRO1', 'M32', 'M32R', 'HD96-24'],
  SSL: ['Live L550', 'Live L500', 'Live L350'],
  Behringer: ['X32', 'Wing'],
  Soundcraft: ['Vi7000', 'Vi3000', 'Vi1000', 'Si Impact'],
  Lawo: ['mc²56', 'mc²36'],
  Other: [],
};
const AU_ROLES = ['FOH', 'Monitor', 'Broadcast', 'Other'];

function auNorm(gig) {
  const a = (gig.audio ||= {});
  a.inputs ||= [];
  a.inputOpts = { autoNumber: true, showPatch: true, showPhantom: true, ...(a.inputOpts || {}) };
  a.outputs ||= [];
  a.outputOpts = { autoNumber: true, showPatch: true, ...(a.outputOpts || {}) };
  a.consoles ||= [];
  a.engineerRequests ??= '';
  const rf = (a.rf ||= {});
  rf.mics ||= []; rf.iems ||= [];
  return a;
}

// [name, mic, stand, phantom, wireless]
const AU_BAND = [
  ['Kick In', 'Beta 91A', 'None'], ['Kick Out', 'D112', 'Short boom'], ['Snare Top', 'SM57', 'Drum clamp'], ['Snare Bottom', 'SM57', 'Short boom'],
  ['Hat', 'KM184', 'Short boom', 1], ['Tom 1', 'e604', 'Drum clamp'], ['Tom 2', 'e604', 'Drum clamp'], ['Floor Tom', 'e604', 'Drum clamp'],
  ['OH L', 'KM184', 'Tall boom', 1], ['OH R', 'KM184', 'Tall boom', 1], ['Bass DI', 'Radial JDI', 'None'], ['Bass Mic', 'Beta 52A', 'Short boom'],
  ['Gtr 1', 'SM57', 'Short boom'], ['Gtr 2', 'SM57', 'Short boom'], ['Acoustic Gtr DI', 'Radial J48', 'None', 1], ['Keys L', 'Radial JDI', 'None'],
  ['Keys R', 'Radial JDI', 'None'], ['Synth L', 'Radial JDI', 'None'], ['Synth R', 'Radial JDI', 'None'], ['Perc 1', 'SM57', 'Short boom'],
  ['Perc 2', 'SM57', 'Short boom'], ['Lead Vox', 'KSM9', 'Tall boom', 0, 'Axient Digital ADX2'], ['BV 1', 'SM58', 'Tall boom'], ['BV 2', 'SM58', 'Tall boom'],
  ['BV 3', 'SM58', 'Tall boom'], ['Track L', 'Stereo DI', 'None'], ['Track R', 'Stereo DI', 'None'], ['Click', 'Line out', 'None'],
  ['Talkback', 'SM58', 'Table stand'], ['Aud L', 'KM184', 'Tall straight', 1], ['Aud R', 'KM184', 'Tall straight', 1], ['Playback Sub', 'Line out', 'None'],
];
const AU_EXTRA = [
  ['Ride', 'KM184', 'Tall boom', 1], ['Tom 3', 'e604', 'Drum clamp'], ['Kick Sample', 'Line out', 'None'], ['Gtr 3', 'SM57', 'Short boom'],
  ['Keys 3 DI', 'Radial JDI', 'None'], ['Perc 3', 'SM57', 'Short boom'], ['Track 3 L', 'Stereo DI', 'None'], ['Track 3 R', 'Stereo DI', 'None'],
];
const auRow = ([name, mic, stand, ph, wl], provider = 'Local') => {
  const group = App.audioCategorise(name);
  return { id: App.uid(), ch: '', patch: '', group, autoGroup: true, name, mic, stand, phantom: !!ph, wireless: wl || 'Wired', provider: wl ? 'Performer' : provider, notes: '' };
};
const auRenumIn = (rows) => rows.forEach((r, i) => (r.ch = i + 1));
const auRenumOut = (rows) => {
  let n = 1;
  rows.forEach((r) => { if (r.format === 'Stereo') { r.mix = `${n}–${n + 1}`; n += 2; } else r.mix = String(n++); });
};

App.page({
  id: 'audio', title: 'Audio', order: 20, key: 'audio', printTitle: 'Audio',

  defaults: () => ({
    inputs: [], inputOpts: { autoNumber: true, showPatch: true, showPhantom: true },
    outputs: [], outputOpts: { autoNumber: true, showPatch: true },
    consoles: [{ id: App.uid(), role: 'FOH', family: '', model: '', exact: false, alternatives: '', stageboxes: '', provider: 'Local', location: '', notes: '' }],
    engineerRequests: '',
    rf: { mics: [], iems: [], antennas: '', distribution: '', batteries: '', notes: '', advanced: false, coordination: '', permittedBands: '', tuningRanges: '', scan: '', antennaPlacement: '', licensing: '' },
  }),

  festival() {
    const inputs = [...AU_BAND, ...AU_EXTRA].map((r) => auRow(r));
    inputs.forEach((r) => { if (/^BV /.test(r.name)) { r.wireless = 'ULXD2/B58'; r.provider = 'Performer'; } });
    auRenumIn(inputs);
    const o = (type, dest, equipment, format = 'Mono', qty = 1, provider = 'Local', notes = '') => ({ id: App.uid(), mix: '', patch: '', dest, type, format, equipment, qty, provider, notes });
    const outputs = [
      o('Wedge', 'Lead vox wedge', 'd&b M4', 'Mono', 2), o('Wedge', 'Gtr wedge', 'd&b M4'), o('Wedge', 'Bass wedge', 'd&b M4'),
      o('Sidefill', 'Sidefill L', 'L-Acoustics A15', 'Mono', 2), o('Sidefill', 'Sidefill R', 'L-Acoustics A15', 'Mono', 2),
      o('Drum sub', 'Drum sub', 'd&b B22-SUB'),
      ...['Lead', 'BV', 'Gtr', 'Bass', 'Keys', 'Drums'].map((d) => o('Stereo IEM', `${d} IEM`, 'Shure PSM1000', 'Stereo', 1, 'Performer')),
      o('Record', 'Multitrack record', 'Tape op / recorder', 'Stereo'), o('Broadcast', 'Broadcast feed', '', 'Stereo'),
    ];
    auRenumOut(outputs);
    const rfRow = (system, model, band, qty, notes = '') => ({ id: App.uid(), system, model, band, qty, provider: 'Performer', notes });
    return {
      inputs, inputOpts: { autoNumber: true, showPatch: true, showPhantom: true },
      outputs, outputOpts: { autoNumber: true, showPatch: true },
      consoles: [
        { id: App.uid(), role: 'FOH', family: 'DiGiCo', model: 'Quantum 338', exact: true, alternatives: 'DiGiCo SD7 or Quantum 7 by prior approval', stageboxes: 'SD-Rack / Quantum rack, 56 in / 32 out, optical loop', provider: 'Performer', location: 'FOH, centre of house', notes: 'Show file supplied on USB.' },
        { id: App.uid(), role: 'Monitor', family: 'DiGiCo', model: 'SD12', exact: true, alternatives: 'DiGiCo SD10', stageboxes: 'Shared rack with FOH via optical split', provider: 'Performer', location: 'Stage left wing', notes: '' },
      ],
      engineerRequests: 'FOH and monitor engineers to have console access from load-in. Please provide a clean, uncluttered FOH position with a tabletop for the engineer laptop.',
      rf: {
        mics: [rfRow('Axient Digital', 'AD4D + ADX2 / KSM9', 'Per coordination', 1, 'Lead vocal'), rfRow('Shure ULX-D', 'ULXD4Q + ULXD2/B58', 'Per coordination', 3, 'Backing vocals')],
        iems: [rfRow('Shure PSM1000', 'P10T transmitters', 'Per coordination', 4, 'Dual-channel, stereo'), rfRow('Shure PSM1000', 'P10R+ beltpacks', 'Per coordination', 8, '6 mixes + 2 spares')],
        antennas: 'Active directional antennas, stage-side, line of sight to performers.',
        distribution: 'Antenna distribution with passive combining; separate mic and IEM paths.',
        batteries: 'Fresh batteries each show; charging station for rechargeables at stage left.',
        notes: 'Performer supplies all transmitters and beltpacks.',
        advanced: true,
        coordination: 'Performer RF tech to coordinate with the festival frequency coordinator before load-in.',
        permittedBands: 'Per local regulator (e.g. ACMA LIPD class licence). Confirm with festival coordinator.',
        tuningRanges: 'Please advise which tuning ranges are clear at the venue; supplied systems cover multiple bands.',
        scan: 'Full scan and walk-test during line check, with all site RF running.',
        antennaPlacement: 'Antennas at stage front, clear of metalwork and LED walls, with line of sight to the full stage.',
        licensing: 'Performer holds responsibility for licensing of own transmitters where required.',
      },
    };
  },

  render(el, gig) {
    const a = auNorm(gig);
    el.append(App.tabs([
      { id: 'inputs', label: 'Input list', render: (p) => auInputs(p, gig, a) },
      { id: 'outputs', label: 'Output list', render: (p) => auOutputs(p, gig, a) },
      { id: 'consoles', label: 'Consoles', render: (p) => auConsoles(p, a) },
      { id: 'rf', label: 'RF / Wireless', render: (p) => auRf(p, a) },
    ], 'audio'));
  },

  print(gig) {
    const a = auNorm(gig);
    const e = App.esc;
    const tbl = (heads, body) => `<table class="p-table"><thead><tr>${heads.map((x) => `<th>${e(x)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table>`;
    const tr = (cells) => `<tr>${cells.map((c) => `<td>${e(c)}</td>`).join('')}</tr>`;
    const out = [];

    if (a.inputs.length) {
      const io = a.inputOpts, ph = io.showPatch !== false, pw = io.showPhantom !== false;
      const heads = ['Ch', ...(ph ? ['Patch'] : []), 'Instrument / Name', 'Mic / DI', 'Stand', ...(pw ? ['+48V'] : []), 'Wireless', 'Provided by', 'Notes'];
      let last, body = '';
      for (const r of a.inputs) {
        if ((r.group || '') !== last) { last = r.group || ''; body += `<tr class="grp"><td colspan="${heads.length}"><b>${e(last || 'Ungrouped')}</b></td></tr>`; }
        body += tr([r.ch, ...(ph ? [r.patch] : []), r.name, r.mic, r.stand, ...(pw ? [r.phantom ? 'Yes' : ''] : []), r.wireless, r.provider, r.notes]);
      }
      out.push(`<h3>Input list</h3>${tbl(heads, body)}`);
    }
    if (a.outputs.length) {
      const ph = a.outputOpts.showPatch !== false;
      const heads = ['Mix', ...(ph ? ['Patch'] : []), 'Destination', 'Type', 'Mono / Stereo', 'Equipment', 'Qty', 'Provided by', 'Notes'];
      out.push(`<h3>Output list</h3>${tbl(heads, a.outputs.map((r) => tr([r.mix, ...(ph ? [r.patch] : []), r.dest, r.type, r.format, r.equipment, r.qty, r.provider, r.notes])).join(''))}`);
    }
    if (a.consoles.length || (a.engineerRequests || '').trim()) {
      let s = '<h3>Consoles</h3>';
      if (a.consoles.length) {
        s += tbl(['Role', 'Console', 'Exact model required', 'Alternatives', 'Stageboxes', 'Provided by', 'Location', 'Notes'],
          a.consoles.map((c) => tr([c.role, `${c.family || ''} ${c.model || ''}`.trim(), c.exact ? 'Yes' : 'No', c.alternatives, c.stageboxes, c.provider, c.location, c.notes])).join(''));
      }
      if ((a.engineerRequests || '').trim()) s += `<p><b>Engineer requests:</b> ${e(a.engineerRequests).replace(/\n/g, '<br>')}</p>`;
      out.push(s);
    }
    const rf = a.rf, rfHeads = ['System', 'Model', 'Band', 'Qty', 'Provided by', 'Notes'];
    const rfRows = (rows) => rows.map((r) => tr([r.system, r.model, r.band, r.qty, r.provider, r.notes])).join('');
    const kv = [['Antennas', rf.antennas], ['Distribution / combining', rf.distribution], ['Batteries / charging', rf.batteries], ['Notes', rf.notes],
      ...(rf.advanced ? [['Frequency coordination', rf.coordination], ['Permitted bands', rf.permittedBands], ['Requested tuning ranges', rf.tuningRanges], ['Scan / walk-test', rf.scan], ['Antenna placement', rf.antennaPlacement], ['Licensing', rf.licensing]] : [])]
      .filter(([, v]) => (v || '').trim());
    if (rf.mics.length || rf.iems.length || kv.length) {
      let s = '<h3>RF / Wireless</h3>';
      if (rf.mics.length) s += `<p><b>Wireless microphone systems</b></p>${tbl(rfHeads, rfRows(rf.mics))}`;
      if (rf.iems.length) s += `<p><b>Wireless IEM systems</b></p>${tbl(rfHeads, rfRows(rf.iems))}`;
      if (kv.length) s += tbl(['Item', 'Detail'], kv.map(([k, v]) => `<tr><td><b>${e(k)}</b></td><td>${e(v).replace(/\n/g, '<br>')}</td></tr>`).join(''));
      out.push(s);
    }
    return out.join('');
  },

  equipment(gig) {
    const a = auNorm(gig), items = [], idx = {};
    const add = (cat, item, qty, notes, provider) => {
      item = String(item || '').trim();
      if (!item) return;
      const k = [cat, item, provider].join('|');
      if (idx[k]) { idx[k].qty += qty; return; }
      items.push((idx[k] = { cat, item, qty, notes: notes || '', provider: provider || 'Local' }));
    };
    a.inputs.forEach((r) => {
      add('Microphones / DI', r.mic, 1, '', r.provider);
      if (r.stand && r.stand !== 'None') add('Stands', r.stand, 1, '', r.provider);
    });
    const q = (r) => Number(r.qty) || 1;
    [...a.rf.mics, ...a.rf.iems].forEach((r) => add('Wireless / IEM', `${r.system || ''} ${r.model || ''}`, q(r), r.notes, r.provider));
    a.outputs.forEach((r) => add('Monitoring', r.equipment, q(r), '', r.provider));
    a.consoles.forEach((c) => add('Consoles', `${c.family || ''} ${c.model || ''}`, 1, [c.role, c.location].filter(Boolean).join(', '), c.provider));
    return items;
  },
});

/* ---------- tabs ---------- */
const auDl = (id, arr) => App.h('datalist', { id }, arr.map((v) => App.h('option', { value: v })));
const auCombo = (row, key, id, label, on) => App.h('input', {
  value: row[key] ?? '', list: id, 'aria-label': label, 'data-k': key,
  oninput: (e) => { row[key] = e.target.value; App.save(); on?.(row, key, e.target.value); },
});
const auBar = (...kids) => App.h('div', { class: 'au-bar' }, kids);

function auInputs(el, gig, a) {
  const h = App.h, rows = a.inputs, io = a.inputOpts;
  const count = h('span', { class: 'au-count', 'aria-live': 'polite' });
  const upd = () => {
    const wl = rows.filter((r) => (r.wireless || '').trim() && !/^wired$/i.test(r.wireless.trim())).length;
    count.textContent = `${rows.length} channels · ${rows.filter((r) => r.phantom).length} on +48V · ${wl} wireless`;
  };
  const renum = () => { if (io.autoNumber) auRenumIn(rows); };
  const cell = (row, key, v) => {
    if (key === 'name' && (!row.group || row.autoGroup)) {
      row.group = App.audioCategorise(v); row.autoGroup = true;
      const g = tbl.querySelector(`tr[data-id="${row.id}"] input[data-k="group"]`);
      if (g) g.value = row.group;
    }
    if (key === 'group') row.autoGroup = false;
    if (key === 'phantom') row.autoPhantom = false;
    if (key === 'mic' && row.autoPhantom !== false) {
      const g = App.gearFind(v);
      if (g && typeof g.phantom === 'boolean') {
        row.phantom = g.phantom;
        const cb = tbl.querySelector(`tr[data-id="${row.id}"] input[type=checkbox]`);
        if (cb) cb.checked = row.phantom;
        App.save();
      }
    }
    upd();
  };
  const tbl = App.table(rows, [
    { key: 'ch', label: 'Ch', type: 'number', width: '64px' },
    { key: 'patch', label: 'Patch', render: (r) => auCombo(r, 'patch', 'au-patch', 'Patch', cell) },
    { key: 'group', label: 'Group', render: (r) => auCombo(r, 'group', 'au-groups', 'Group', cell) },
    { key: 'name', label: 'Instrument / Name' },
    { key: 'mic', label: 'Mic / DI', render: (r) => auCombo(r, 'mic', 'au-mics', 'Mic / DI', cell) },
    { key: 'stand', label: 'Stand', render: (r) => auCombo(r, 'stand', 'au-stands', 'Stand', cell) },
    { key: 'phantom', label: '+48V', type: 'checkbox' },
    { key: 'wireless', label: 'Wireless', render: (r) => auCombo(r, 'wireless', 'au-wl', 'Wireless', cell) },
    { key: 'provider', label: 'Provided by', type: 'provider' },
    { key: 'notes', label: 'Notes' },
  ], {
    groupBy: 'group', addLabel: 'Add channel', empty: 'No channels yet. Add one, or use the 5-piece band preset.',
    newRow: () => ({ ch: '', patch: '', group: '', autoGroup: true, autoPhantom: true, name: '', mic: '', stand: '', phantom: false, wireless: 'Wired', provider: 'Local', notes: '' }),
    onChange: () => { renum(); upd(); },
    onCell: cell,
    extraButtons: [
      h('button', { onclick: () => {
        rows.sort((x, y) => AU_GROUPS.indexOf(x.group || 'Other') - AU_GROUPS.indexOf(y.group || 'Other')); // stable
        auRenumIn(rows); App.save(); tbl.refresh(); upd();
      } }, 'Sort by group'),
      h('button', { onclick: () => {
        if (rows.length && !confirm(`The list already has ${rows.length} channels. Append the 5-piece band preset?`)) return;
        AU_BAND.forEach((r) => rows.push(auRow(r)));
        renum(); App.save(); tbl.refresh(); upd();
      } }, 'Add 5-piece band'),
    ],
  });
  const devices = (gig.patch?.devices || []).map((d) => d.name).filter(Boolean);
  el.append(
    auDl('au-mics', [...new Set([...App.gearList(['mics', 'dis']), ...AU_MICS])]), auDl('au-stands', AU_STANDS),
    auDl('au-wl', ['Wired', ...App.gearList('wirelessMics', (r) => /Handheld|Bodypack|System|Plug-on|Headset|Lavalier|Digital guitar/.test(r.kind))]), auDl('au-groups', AU_GROUPS), auDl('au-patch', devices),
    auBar(App.toggle(io, 'autoNumber', 'Auto re-number', () => { renum(); App.save(); tbl.refresh(); }),
      App.toggle(io, 'showPatch', 'Patch column in PDF'), App.toggle(io, 'showPhantom', '+48V in PDF'), count),
    tbl);
  upd();
}

function auOutputs(el, gig, a) {
  const h = App.h, rows = a.outputs, oo = a.outputOpts;
  const renum = () => { if (oo.autoNumber) auRenumOut(rows); };
  const tbl = App.table(rows, [
    { key: 'mix', label: 'Mix', width: '70px' },
    { key: 'patch', label: 'Patch', render: (r) => auCombo(r, 'patch', 'au-patch', 'Patch') },
    { key: 'dest', label: 'Destination' },
    { key: 'type', label: 'Type', type: 'select', options: AU_OUT_TYPES, noBlank: true },
    { key: 'format', label: 'Mono / Stereo', type: 'select', options: ['Mono', 'Stereo'], noBlank: true },
    { key: 'equipment', label: 'Equipment', render: (r) => auCombo(r, 'equipment', 'au-oeq', 'Equipment') },
    { key: 'qty', label: 'Qty', type: 'number', width: '64px', min: 0 },
    { key: 'provider', label: 'Provided by', type: 'provider' },
    { key: 'notes', label: 'Notes' },
  ], {
    addLabel: 'Add output', empty: 'No outputs yet.',
    newRow: () => ({ mix: '', patch: '', dest: '', type: 'Wedge', format: 'Mono', equipment: '', qty: 1, provider: 'Local', notes: '' }),
    onChange: renum,
    onCell: (row, key) => { if (key === 'format' && oo.autoNumber) { renum(); tbl.refresh(); } },
  });
  el.append(auDl('au-patch', (gig.patch?.devices || []).map((d) => d.name).filter(Boolean)), auDl('au-oeq', [...new Set([...App.gearList(['speakers', 'iems']), ...AU_OUT_EQUIP])]),
    auBar(App.toggle(oo, 'autoNumber', 'Auto re-number', () => { renum(); App.save(); tbl.refresh(); }), App.toggle(oo, 'showPatch', 'Patch column in PDF')),
    tbl);
}

function auConsoles(el, a) {
  const h = App.h;
  const list = h('div');
  let n = 0;
  const brands = [...new Set(App.gearList('consoles').length ? (App.GEAR.consoles || []).map((r) => r.brand) : Object.keys(AU_CONSOLES))].filter((b) => b && b !== 'Other').sort();
  const models = (fam) => {
    const m = App.gearList('consoles', (r) => r.brand === fam);
    return m.length ? m : App.gearList('consoles');
  };
  const card = (c) => {
    const id = 'au-model' + ++n;
    const dl = auDl(id, models(c.family));
    const model = h('input', { value: c.model ?? '', list: id, 'aria-label': 'Exact model', oninput: (e) => { c.model = e.target.value; App.save(); } });
    return App.card(null, null,
      h('div', { class: 'au-card-head' }, h('strong', {}, `${c.role || 'Console'} console`),
        h('button', { class: 'danger', onclick: () => { a.consoles.splice(a.consoles.indexOf(c), 1); App.save(); draw(); } }, 'Remove console')),
      App.grid(
        App.field(c, 'role', { label: 'Role', type: 'select', options: AU_ROLES, noBlank: true }),
        App.field(c, 'family', { label: 'Console family', type: 'select', options: [...new Set([...brands, ...(c.family ? [c.family] : []), 'Other'])], onChange: (v) => dl.replaceChildren(...models(v).map((m) => h('option', { value: m }))) }),
        h('label', { class: 'field' }, h('span', { class: 'lbl' }, 'Exact model'), model, dl),
        App.field(c, 'exact', { label: 'Exact model required', type: 'checkbox' }),
        App.field(c, 'alternatives', { label: 'Accepted alternatives', wide: true }),
        App.field(c, 'stageboxes', { label: 'Stageboxes required', wide: true, placeholder: 'e.g. 1 x 56-in / 32-out rack' }),
        h('p', { class: 'muted' }, App.link('patch', 'Set up stageboxes in Patch & Network →')),
        App.field(c, 'provider', { label: 'Provided by', type: 'provider' }),
        App.field(c, 'location', { label: 'Location' }),
        App.field(c, 'notes', { label: 'Notes', wide: true })));
  };
  const draw = () => list.replaceChildren(...a.consoles.map(card), ...(a.consoles.length ? [] : [h('p', { class: 'muted' }, 'No consoles yet.')]));
  draw();
  el.append(list,
    h('div', { class: 'au-bar' }, h('button', { onclick: () => {
      a.consoles.push({ id: App.uid(), role: a.consoles.length ? 'Monitor' : 'FOH', family: '', model: '', exact: false, alternatives: '', stageboxes: '', provider: 'Local', location: '', notes: '' });
      App.save(); draw();
    } }, '+ Add console')),
    App.card('Engineer requests', 'Anything the FOH or monitor engineer needs.', App.field(a, 'engineerRequests', { label: 'Engineer requests', type: 'textarea', rows: 4 })));
}

function auRf(el, a) {
  const rf = a.rf, rfCols = (list) => [
    { key: 'system', label: 'System', list }, { key: 'model', label: 'Model', list }, { key: 'band', label: 'Band' },
    { key: 'qty', label: 'Qty', type: 'number', width: '64px', min: 0 }, { key: 'provider', label: 'Provided by', type: 'provider' }, { key: 'notes', label: 'Notes' },
  ];
  const nr = () => ({ system: '', model: '', band: '', qty: 1, provider: 'Local', notes: '' });
  const adv = rf.advanced ? App.card('Advanced RF', null, App.grid(
    App.field(rf, 'coordination', { label: 'Frequency coordination', type: 'textarea' }),
    App.field(rf, 'permittedBands', { label: 'Permitted bands', type: 'textarea', placeholder: 'Per your local regulator, e.g. ACMA LIPD class licence in Australia' }),
    App.field(rf, 'tuningRanges', { label: 'Requested tuning ranges', type: 'textarea' }),
    App.field(rf, 'scan', { label: 'Scan / walk-test', type: 'textarea' }),
    App.field(rf, 'antennaPlacement', { label: 'Antenna placement', type: 'textarea' }),
    App.field(rf, 'licensing', { label: 'Licensing', type: 'textarea' }))) : null;
  el.append(
    App.card('Wireless microphone systems', null, App.table(rf.mics, rfCols(App.gearList('wirelessMics')), { newRow: nr, addLabel: 'Add mic system', empty: 'No wireless mic systems.' })),
    App.card('Wireless IEM systems', null, App.table(rf.iems, rfCols(App.gearList('iems')), { newRow: nr, addLabel: 'Add IEM system', empty: 'No wireless IEM systems.' })),
    App.card('RF infrastructure', null, App.grid(
      App.field(rf, 'antennas', { label: 'Antennas', type: 'textarea' }),
      App.field(rf, 'distribution', { label: 'Distribution / combining', type: 'textarea' }),
      App.field(rf, 'batteries', { label: 'Battery / charging', type: 'textarea' }),
      App.field(rf, 'notes', { label: 'Notes', type: 'textarea' }))),
    App.h('div', { class: 'au-bar' }, App.toggle(rf, 'advanced', 'Advanced RF', () => App.rerender())),
    adv);
}
