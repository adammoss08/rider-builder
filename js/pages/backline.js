'use strict';
// Backline page: 8 categories of {item, model, qty, provider, notes}.
(function () {
  const h = App.h;
  App.css(`
.pg-backline .chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}
.pg-backline .chip{padding:3px 10px;border:1px solid var(--accent);border-radius:999px;font-size:13px}
.pg-backline .chip.off{border-color:var(--border,#444);opacity:.7}
.pg-backline .cat-count{font-weight:400;font-size:13px;margin-left:8px}
`);
  const r = (item, model, qty, notes) => ({ item, model: model || '', qty, notes: notes || '' });
  const CATS = [
    { k: 'drums', label: 'Drums',
      items: ['Kick 22"', 'Kick 24"', 'Rack tom 10"', 'Rack tom 12"', 'Floor tom 14"', 'Floor tom 16"', 'Snare 14"', 'Hi-hat stand', 'Cymbal stand (boom)', 'Cymbal stand (straight)', 'Snare stand', 'Tom mount / stand', 'Drum throne', 'Kick pedal', 'Double pedal', 'Hi-hat clutch', 'Drum rug', 'Drum riser', 'Cymbals', 'Electronic kit'],
      models: ["DW Collector's", 'DW Performance', 'Yamaha Recording Custom', 'Gretsch USA Custom', 'Pearl Reference', 'Ludwig Classic Maple', 'Tama Starclassic', 'Sonor SQ2', 'DW 9000 hardware', 'DW 5000 pedal', 'Roland TD-50', 'Roland TD-17'],
      pack: [r('Kick 22"', "DW Collector's", 1), r('Rack tom 12"', "DW Collector's", 1), r('Floor tom 16"', "DW Collector's", 1), r('Snare 14"', '', 1), r('Hi-hat stand', 'DW 9000', 1), r('Cymbal stand (boom)', 'DW 9000', 3), r('Snare stand', 'DW 9000', 1), r('Drum throne', '', 1), r('Kick pedal', '', 1), r('Drum rug', '', 1), r('Drum riser', '2.4 x 2.4 m, 0.4 m high', 1)] },
    { k: 'guitar', label: 'Guitar',
      items: ['Amp head', '4×12 cab', '2×12 cab', 'Combo amp', 'Guitar stand', 'Acoustic guitar stand', 'Pedalboard power', 'Amp stand / wedge', 'Guitar stool', 'Tuner'],
      models: ['Fender Twin Reverb', 'Fender Deluxe Reverb', 'Vox AC30', 'Marshall JCM800', 'Marshall JCM900', 'Marshall 1960A', 'Mesa Dual Rectifier', 'Mesa 4×12 Rectifier', 'Orange Rockerverb', 'Orange PPC412', 'Line 6 Helix'],
      pack: [r('Amp head', 'Marshall JCM800', 1), r('4×12 cab', 'Marshall 1960A', 1), r('Combo amp', 'Fender Twin Reverb', 1), r('Guitar stand', '', 4), r('Pedalboard power', '', 1)] },
    { k: 'bass', label: 'Bass',
      items: ['Bass amp head', '8×10 cab', '4×10 cab', '1×15 cab', 'Combo amp', 'Bass stand', 'DI box', 'Pedalboard power', 'Bass stool'],
      models: ['Ampeg SVT-CL', 'Ampeg SVT-4 Pro', 'Ampeg SVT-810E', 'Ampeg Portaflex', 'Darkglass Microtubes', 'Markbass Little Mark', 'Markbass 4×10', 'Aguilar Tone Hammer', 'Gallien-Krueger MB800'],
      pack: [r('Bass amp head', 'Ampeg SVT-CL', 1), r('8×10 cab', 'Ampeg SVT-810E', 1), r('Bass stand', '', 2), r('Pedalboard power', '', 1)] },
    { k: 'keys', label: 'Keys',
      items: ['Stage piano', 'Synth', 'Organ', 'Leslie', 'Keyboard stand (single)', 'Keyboard stand (2-tier)', 'Keyboard bench', 'Sustain pedal', 'Expression pedal', 'Keyboard amp', 'Piano (grand)', 'Piano (upright)'],
      models: ['Nord Stage 4', 'Nord Electro 6', 'Nord Lead A1', 'Yamaha CP88', 'Yamaha CP73', 'Roland RD-2000', 'Roland Jupiter-X', 'Korg Kronos', 'Korg Nautilus', 'Moog Sub 37', 'Hammond B3 + Leslie 122', 'Hammond SK Pro', 'Yamaha C7 grand'],
      pack: [r('Stage piano', 'Nord Stage 4', 1), r('Synth', 'Korg Kronos', 1), r('Keyboard stand (2-tier)', '', 1), r('Keyboard bench', '', 1), r('Sustain pedal', '', 2)] },
    { k: 'instruments', label: 'Instruments',
      items: ['Acoustic guitar', 'Electric guitar', 'Bass guitar', 'Violin', 'Cello', 'Saxophone stand', 'Trumpet stand', 'Music stand', 'Stool', 'Mandolin / banjo stand', 'Horn stand', 'Music stand light'],
      models: ['Taylor 814ce', 'Martin D-28', 'Fender Stratocaster', 'Gibson Les Paul', 'Fender Precision Bass', 'Fender Jazz Bass', 'Yamaha Silent Violin'],
      pack: [r('Music stand', '', 2), r('Music stand light', '', 2), r('Stool', '', 2)] },
    { k: 'percussion', label: 'Percussion',
      items: ['Congas', 'Bongos', 'Timbales', 'Djembe', 'Cajón', 'Percussion rack', 'Percussion table', 'Cowbell / block', 'Tambourine mount', 'Sample pad', 'Percussion stool', 'Percussion rug'],
      models: ['LP Classic Congas', 'LP Aspire Bongos', 'Meinl Timbales', 'Roland SPD-SX Pro', 'Roland Octapad', 'Gon Bops Congas'],
      pack: [r('Congas', 'LP Classic Congas', 1), r('Bongos', '', 1), r('Percussion table', '', 1), r('Percussion stool', '', 1), r('Percussion rug', '', 1)] },
    { k: 'playback', label: 'Playback / DJ / Misc',
      items: ['CDJ', 'DJ mixer', 'DJ booth / table', 'Laptop stand', 'Playback laptop', 'Audio interface', 'MIDI controller', 'Click / cue feed', 'Timecode source', 'Sampler', 'Turntable'],
      models: ['Pioneer CDJ-3000', 'Pioneer CDJ-2000NXS2', 'Pioneer DJM-A9', 'Pioneer DJM-900NXS2', 'Technics SL-1200 MK7', 'RME Fireface UFX+', 'MOTU 828', 'Ableton Live', 'QLab', 'Allen & Heath Xone:96'],
      pack: [r('Playback laptop', '', 1, 'Tracks/click via Ableton Live'), r('Audio interface', 'RME Fireface UFX+', 1), r('Laptop stand', '', 1), r('Click / cue feed', '', 1)] },
    { k: 'support', label: 'Support items',
      items: ['Power strip / distro', 'Gaffer tape', 'Carpet / stage rug', 'Towels', 'Fan', 'Side fill', 'Drum fill', 'Setlist holder', 'Guitar tech table', 'Tool kit', 'Stage lamp', 'Instrument cases storage'],
      models: [],
      pack: [r('Power strip / distro', '', 8, 'Per position, stage left/right/upstage'), r('Fan', '', 2), r('Towels', '', 6), r('Guitar tech table', '', 1), r('Stage lamp', '', 2)] },
  ];
  const rows = (b, k) => (b[k] ||= []);
  const filled = (b) => CATS.filter((c) => rows(b, c.k).length).length;

  App.page({
    id: 'backline', title: 'Backline', order: 50, key: 'backline', printTitle: 'Backline',
    defaults: () => ({ drums: [], guitar: [], bass: [], keys: [], instruments: [], percussion: [], playback: [], support: [], notes: '' }),
    festival: () => {
      const f = (k, a) => a.map((x) => ({ id: App.uid(), item: x[0], model: x[1] || '', qty: x[2], provider: x[3] || 'Local', notes: x[4] || '' }));
      const d = { notes: 'Exact models preferred; equivalent professional-grade alternatives approved by the backline tech are acceptable. All amps to be tested and working before load-in.' };
      d.drums = f('d', [['Kick 22"', "DW Collector's", 1], ['Rack tom 12"', "DW Collector's", 1], ['Floor tom 16"', "DW Collector's", 1], ['Snare 14"', 'Ludwig Supraphonic', 1], ['Hi-hat stand', 'DW 9000', 1], ['Cymbal stand (boom)', 'DW 9000', 3], ['Snare stand', 'DW 9000', 1], ['Drum throne', '', 1], ['Kick pedal', 'DW 5000', 1, 'Performer', 'Drummer brings own'], ['Drum rug', '', 1], ['Drum riser', '2.4 x 2.4 m, 0.4 m high', 1]]);
      d.guitar = f('g', [['Amp head', 'Marshall JCM800', 2], ['4×12 cab', 'Marshall 1960A', 2], ['Combo amp', 'Fender Twin Reverb', 1], ['Guitar stand', '', 6], ['Pedalboard power', '', 2]]);
      d.bass = f('b', [['Bass amp head', 'Ampeg SVT-CL', 1], ['8×10 cab', 'Ampeg SVT-810E', 1], ['Bass stand', '', 2]]);
      d.keys = f('k', [['Stage piano', 'Nord Stage 4', 1], ['Synth', 'Korg Kronos', 1], ['Keyboard stand (2-tier)', '', 2], ['Keyboard bench', '', 1], ['Sustain pedal', '', 2]]);
      d.instruments = f('i', [['Music stand', '', 2]]);
      d.percussion = f('p', [['Percussion table', '', 1], ['Sample pad', 'Roland SPD-SX Pro', 1, 'Performer']]);
      d.playback = f('pb', [['Playback laptop', '', 1, 'Performer', 'Ableton Live, click and tracks'], ['Audio interface', 'RME Fireface UFX+', 1, 'Performer'], ['Laptop stand', '', 1]]);
      d.support = f('s', [['Power strip / distro', '', 8], ['Fan', '', 2], ['Towels', '', 6]]);
      return d;
    },
    render(el, gig) {
      const b = gig.backline;
      const chipCount = h('span', { class: 'chip' });
      const chipRow = h('div', { class: 'chips' });
      const update = () => {
        chipCount.textContent = `${filled(b)} of ${CATS.length} categories filled`;
        chipRow.replaceChildren(chipCount, ...CATS.map((c) => h('span', { class: 'chip' + (rows(b, c.k).length ? '' : ' off') }, `${c.label}: ${rows(b, c.k).length}`)));
      };
      update();
      el.append(chipRow);
      CATS.forEach((c) => {
        const list = rows(b, c.k);
        const models = [...new Set([...App.gearList(c.k), ...(c.models || [])])];
        const t = App.table(list, [
          { key: 'item', label: 'Item', list: c.items, placeholder: 'Item' },
          { key: 'model', label: 'Model', list: models, placeholder: 'Model' },
          { key: 'qty', label: 'Qty', type: 'number', width: '70px', min: 0 },
          { key: 'provider', label: 'Provider', type: 'provider', width: '110px' },
          { key: 'notes', label: 'Notes' },
        ], {
          newRow: () => ({ item: '', model: '', qty: 1, provider: 'Local', notes: '' }),
          addLabel: 'Add ' + c.label.toLowerCase() + ' item', empty: 'Nothing requested.', onChange: update,
          extraButtons: h('button', { onclick: () => { c.pack.forEach((p) => list.push({ id: App.uid(), provider: 'Local', ...p })); App.save(); t.refresh(); update(); } }, 'Quick package'),
        });
        el.append(App.card(c.label, null, t));
      });
      el.append(App.card('Backline notes', null, App.field(b, 'notes', { type: 'textarea', label: 'Section notes' })));
    },
    print(gig) {
      const b = gig.backline || {};
      const out = CATS.map((c) => {
        const rs = (b[c.k] || []).filter((x) => x.item);
        if (!rs.length) return '';
        return `<h3>${App.esc(c.label)}</h3><table class="p-table"><tr><th>Item</th><th>Model</th><th>Qty</th><th>Provider</th><th>Notes</th></tr>${rs.map((x) => `<tr><td>${App.esc(x.item)}</td><td>${App.esc(x.model)}</td><td>${App.esc(x.qty)}</td><td>${App.esc(x.provider)}</td><td>${App.esc(x.notes)}</td></tr>`).join('')}</table>`;
      }).join('');
      if (!out && !b.notes) return '';
      return out + (b.notes ? `<h3>Notes</h3><p>${App.esc(b.notes).replace(/\n/g, '<br>')}</p>` : '');
    },
    equipment(gig) {
      const b = gig.backline || {};
      return CATS.flatMap((c) => (b[c.k] || []).filter((x) => x.item).map((x) => ({
        cat: 'Backline · ' + c.label, item: x.model ? `${x.item} — ${x.model}` : x.item, qty: x.qty, notes: x.notes, provider: x.provider,
      })));
    },
  });
})();
