'use strict';
// Overview: gig details, stats, cover logo, contacts, performers.
App.css(`
.pg-overview .stats { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 10px; }
.pg-overview .stat small { display: block; color: var(--muted); margin: 2px 0 4px; min-height: 1.2em; }
.pg-overview .logo-prev { background: #fff; border: 1px solid var(--line); border-radius: var(--radius); padding: 10px; max-width: 320px; margin-bottom: 10px; }
.pg-overview .logo-prev img { max-width: 100%; max-height: 120px; display: block; }
`);
(() => {
  const ROLES = ['Tour manager', 'Production manager', 'FOH engineer', 'Monitor engineer', 'LD', 'Stage manager', 'Backline tech', 'Promoter', 'Artist manager', 'Agent'];
  const INSTR = ['Lead vocals', 'Backing vocals', 'Drums', 'Bass', 'Guitar', 'Keys', 'Percussion', 'DJ', 'Saxophone', 'Trumpet', 'Trombone', 'Violin', 'Playback / MD'];
  const sum = (a, f) => (a || []).reduce((n, x) => n + (Number(f(x)) || 0), 0);

  function stats(gig) {
    const a = gig.audio || {}, inputs = a.inputs || [], outs = a.outputs || [], cons = a.consoles || [];
    const rf = a.rf || {}, st = gig.stage || {}, bl = gig.backline || {}, pr = gig.production || {};
    const blKeys = ['drums', 'guitar', 'bass', 'keys', 'instruments', 'percussion', 'playback', 'support'];
    const console_ = (r) => cons.filter((c) => c.role === r).map((c) => c.model).filter(Boolean).join(', ') || '—';
    return [
      { page: 'audio', label: 'Inputs', value: inputs.length, detail: `${inputs.filter((i) => i.phantom).length} × +48V · ${inputs.filter((i) => (i.wireless || '').trim() && !/^wired$/i.test(i.wireless.trim())).length} wireless` },
      { page: 'audio', label: 'Outputs', value: outs.length + ' mixes', detail: `${sum(outs, (o) => (o.format === 'Stereo' ? 2 : 1))} physical outs` },
      { page: 'audio', label: 'Consoles', value: cons.length, detail: `FOH: ${console_('FOH')} · Mon: ${console_('Monitor')}` },
      { page: 'audio', label: 'RF channels', value: sum(rf.mics, (r) => r.qty) + sum(rf.iems, (r) => r.qty), detail: `${sum(rf.mics, (r) => r.qty)} mic · ${sum(rf.iems, (r) => r.qty)} IEM` },
      { page: 'stage', label: 'Stage plot', value: `${st.w || 0} × ${st.d || 0} ${st.unit || 'm'}`, detail: `${(st.items || []).length} items placed` },
      { page: 'backline', label: 'Backline', value: blKeys.reduce((n, k) => n + (bl[k] || []).length, 0) + ' items', detail: `${blKeys.filter((k) => (bl[k] || []).length).length} categories filled` },
      { page: 'lighting', label: 'Lighting', value: sum(gig.lighting?.fixtures, (f) => f.qty), detail: 'fixture units' },
      { page: 'production', label: 'Stage production', value: Object.values(pr).reduce((n, v) => n + (Array.isArray(v) ? v.length : 0), 0), detail: 'items' },
    ];
  }

  App.page({
    id: 'overview', title: 'Overview', order: 10, key: 'info', printTitle: 'General information',
    defaults: () => ({ project: '', artist: '', event: '', venue: '', city: '', date: '', showTime: '', setLength: '', preparedBy: '', role: '', company: 'ApexAV', email: '', phone: '', intro: '', logoFileId: null, contacts: [], performers: [] }),
    festival: () => {
      const c = (role, name, phone, email) => ({ id: App.uid(), role, name, phone, email });
      const p = (name, role, role2, notes) => ({ id: App.uid(), name, role, role2, notes });
      return {
        project: 'Headliner — Summer Festival 2026', artist: 'Headliner', event: 'Summer Festival — Main Stage', venue: 'Showgrounds Main Stage', city: 'Melbourne VIC',
        date: '2026-12-12', showTime: '21:30', setLength: '75 minutes', preparedBy: 'Adam Moss · ApexAV', role: 'Production manager', company: 'ApexAV', email: 'adam@apexav.example', phone: '0400 000 000',
        intro: 'This rider describes the technical requirements for the Headliner festival performance. Items marked Local are supplied by ApexAV; Venue items are expected from the festival. Please contact the production manager with any questions or substitutions.',
        logoFileId: null,
        contacts: [
          c('Tour manager', 'Sam Carter', '0411 111 111', 'sam@headliner.example'), c('Production manager', 'Adam Moss', '0400 000 000', 'adam@apexav.example'),
          c('FOH engineer', 'Jo Nguyen', '0422 222 222', 'jo@headliner.example'), c('Monitor engineer', 'Pat Lee', '0433 333 333', 'pat@headliner.example'),
          c('LD', 'Kim Rossi', '0444 444 444', 'kim@headliner.example'), c('Promoter', 'Festival Production Office', '03 5550 0000', 'production@summerfestival.example'),
        ],
        performers: [
          p('Alex Rivera', 'Lead vocals', 'Guitar', 'IEM stereo, wireless handheld'), p('Jordan Blake', 'Guitar', 'Backing vocals', 'IEM stereo'),
          p('Casey Moore', 'Bass', 'Backing vocals', 'IEM stereo'), p('Riley Quinn', 'Drums', '', 'IEM stereo, drum sub'),
          p('Morgan Ellis', 'Keys', 'Backing vocals', 'Two keyboards, IEM stereo'), p('Taylor Reed', 'Percussion', '', 'IEM mono'),
          p('Drew Park', 'Playback / MD', 'Keys', 'Laptop + click, IEM stereo'),
        ],
      };
    },
    render(el, gig) {
      const i = gig.info;
      i.contacts ||= []; i.performers ||= [];
      i.company ??= 'ApexAV';
      const f = (k, label, o) => App.field(i, k, { label, ...o });
      const img = App.h('img', { alt: 'Cover logo' });
      App.logoSrc(gig).then((s) => (img.src = s));
      const dropOld = async () => { if (i.logoFileId) await App.files.del(i.logoFileId); };
      el.append(
        App.card('Gig details', null, App.grid(
          f('project', 'Project'), f('artist', 'Artist'), f('event', 'Event'), f('venue', 'Venue'), f('city', 'City'),
          f('date', 'Date', { type: 'date' }), f('showTime', 'Show time', { type: 'time' }), f('setLength', 'Set length', { placeholder: 'e.g. 75 minutes' }),
          f('preparedBy', 'Prepared by'), f('role', 'Role'), f('company', 'Company'), f('email', 'Email', { type: 'email' }), f('phone', 'Phone', { type: 'tel' }),
          f('intro', 'Introduction', { type: 'textarea', rows: 4 }))),
        App.card('Summary', 'Live counts from the rest of the rider.', App.h('div', { class: 'stats' }, stats(gig).map((s) =>
          App.h('div', { class: 'stat' }, App.h('b', {}, s.value), App.h('span', {}, s.label), App.h('small', {}, s.detail), App.link(s.page, 'Open ' + s.label.toLowerCase()))))),
        App.card('Cover logo', 'Shown on the cover page of the exported rider.',
          App.h('div', { class: 'logo-prev' }, img),
          App.h('div', { class: 'row' },
            App.upload({ label: 'Upload logo', accept: 'image/png,image/jpeg,image/svg+xml', maxMB: 5, onFile: async (id) => { await dropOld(); i.logoFileId = id; App.save(); App.rerender(); } }),
            App.h('button', { onclick: async () => { await dropOld(); i.logoFileId = null; App.save(); App.rerender(); } }, 'Reset to ApexAV logo'))),
        App.card('Additional contacts', null, App.table(i.contacts, [
          { key: 'role', label: 'Role', list: ROLES }, { key: 'name', label: 'Name' }, { key: 'phone', label: 'Phone', type: 'tel' }, { key: 'email', label: 'Email', type: 'email' },
        ], { addLabel: 'Add contact', empty: 'No contacts yet.' })),
        App.card('Performers', null, App.table(i.performers, [
          { key: 'name', label: 'Name' }, { key: 'role', label: 'Role', list: INSTR }, { key: 'role2', label: 'Second role', list: INSTR }, { key: 'notes', label: 'Notes' },
        ], { addLabel: 'Add performer', empty: 'No performers yet.' })));
    },
    print(gig) {
      const i = gig.info || {}, e = App.esc;
      const kv = [['Artist', i.artist], ['Project', i.project], ['Event', i.event], ['Venue', i.venue], ['City', i.city], ['Date', i.date], ['Show time', i.showTime], ['Set length', i.setLength],
        ['Prepared by', [i.preparedBy, i.role].filter(Boolean).join(' — ')], ['Company', i.company], ['Email', i.email], ['Phone', i.phone]].filter(([, v]) => v);
      const tbl = (head, rows) => rows.length ? `<table class="p-table"><thead><tr>${head.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((x) => `<td>${e(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '';
      return (i.intro ? `<p>${e(i.intro).replace(/\n/g, '<br>')}</p>` : '') +
        `<table class="p-table"><tbody>${kv.map(([k, v]) => `<tr><th style="width:30%">${k}</th><td>${e(v)}</td></tr>`).join('')}</tbody></table>` +
        ((i.contacts || []).length ? '<h3>Contacts</h3>' + tbl(['Role', 'Name', 'Phone', 'Email'], i.contacts.map((c) => [c.role, c.name, c.phone, c.email])) : '') +
        ((i.performers || []).length ? '<h3>Performers</h3>' + tbl(['Name', 'Role', 'Second role', 'Notes'], i.performers.map((p) => [p.name, p.role, p.role2, p.notes])) : '');
    },
  });
})();
