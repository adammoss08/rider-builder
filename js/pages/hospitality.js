'use strict';
// Hospitality (travel party, catering, dressing rooms, hotel, transport) and Local Crew pages.
(function () {
  const h = App.h;
  App.css(`
.pg-hospitality .sub{margin:12px 0 6px;font-size:14px}
.pg-hospitality .row{display:flex;gap:16px;flex-wrap:wrap;margin:8px 0}
.pg-crew .hint{margin:0 0 10px}
`);
  const nl = (s) => App.esc(s).replace(/\n/g, '<br>');
  const ptable = (head, body) => `<table class="p-table"><tr>${head.map((x) => `<th>${App.esc(x)}</th>`).join('')}</tr>${body.map((r) => `<tr>${r.map((x) => `<td>${App.esc(x)}</td>`).join('')}</tr>`).join('')}</table>`;
  // key/value table; skips blank values, true -> Yes
  const kv = (title, pairs) => {
    const rs = pairs.filter(([, v]) => v !== '' && v != null && v !== false && v !== 0).map(([k, v]) => [k, v === true ? 'Yes' : v]);
    return rs.length ? `<h3>${App.esc(title)}</h3>` + ptable(['Detail', 'Value'], rs) : '';
  };
  const mkParty = (a) => a.map((x) => ({ id: App.uid(), name: x[0], role: x[1], phone: x[2] || '' }));

  App.page({
    id: 'hospitality', title: 'Hospitality', order: 80, key: 'hospitality', printTitle: 'Hospitality',
    defaults: () => ({ party: [], catering: {}, dressing: {}, hotel: {}, transport: {}, notes: '' }),
    festival: () => ({
      party: mkParty([['Artist 1', 'Vocals'], ['Artist 2', 'Guitar'], ['Artist 3', 'Bass'], ['Artist 4', 'Drums'], ['Artist 5', 'Keys'], ['Artist 6', 'Keys / backing vocals'], ['Tour manager', 'Tour manager'], ['FOH engineer', 'Audio'], ['Monitor engineer', 'Audio'], ['Lighting designer', 'Lighting'], ['Video director', 'Video'], ['Backline tech', 'Crew'], ['Guitar tech', 'Crew'], ['Merch manager', 'Merchandise']]),
      catering: { people: 20, meals: 20, mealTime: '5:00 pm', vegetarian: 3, vegan: 1, glutenFree: 2, allergies: 'One tree-nut allergy, please label all dishes.', drinks: 'Still and sparkling water, juices, soft drinks, hot tea and coffee, beer and wine for after the show.', snacks: 'Fresh fruit, nuts, protein bars, chocolate.', notes: 'Hot meal served at least 2 hours before show time.' },
      dressing: { rooms: 2, seats: 10, towels: 20, lockable: true, shower: true, mirror: true, iron: true, wifi: true, notes: 'Rooms close to the stage, with air-conditioning.' },
      hotel: { standard: '4-star or better, central to venue', singles: 10, doubles: 2, nights: 3, maxTravel: 20, breakfast: true, notes: 'Late check-out for the day after the show.' },
      transport: { airport: true, vehicles: 2, vehicleType: '11-seat passenger van', car: 2, van: 2, truck: 1, loadIn: 'Direct truck access to stage, loading dock if available.', notes: 'Secure parking within sight of the loading area.' },
      notes: '',
    }),
    render(el, gig) {
      const g = gig.hospitality;
      for (const k of ['catering', 'dressing', 'hotel', 'transport']) g[k] ||= {};
      g.party ||= [];
      const { catering: c, dressing: d, hotel: ho, transport: tr } = g;
      const num = (label) => ({ label, type: 'number', min: 0 });
      const party = App.table(g.party, [
        { key: 'name', label: 'Name' }, { key: 'role', label: 'Role' }, { key: 'phone', label: 'Phone', type: 'tel' },
      ], {
        addLabel: 'Add person', empty: 'No travel party listed.',
        extraButtons: h('button', { onclick: () => {
          (gig.info?.performers || []).forEach((p) => g.party.push({ id: App.uid(), name: p.name || '', role: p.role || '', phone: '' }));
          App.save(); party.refresh();
        } }, 'Add band members'),
      });
      el.append(
        App.card('Travel party', null, party),
        App.card('Catering & drinks', null, App.grid(
          App.field(c, 'people', num('People to cater')), App.field(c, 'meals', num('Hot meals')), App.field(c, 'mealTime', { label: 'Meal time', type: 'time' }),
          App.field(c, 'vegetarian', num('Vegetarian')), App.field(c, 'vegan', num('Vegan')), App.field(c, 'glutenFree', num('Gluten-free')),
          App.field(c, 'allergies', { label: 'Allergies', type: 'textarea' }), App.field(c, 'drinks', { label: 'Drinks', type: 'textarea' }),
          App.field(c, 'snacks', { label: 'Snacks', type: 'textarea' }), App.field(c, 'notes', { label: 'Catering notes', type: 'textarea' }))),
        App.card('Dressing rooms', null, App.grid(
          App.field(d, 'rooms', num('Rooms')), App.field(d, 'seats', num('Seats')), App.field(d, 'towels', num('Towels'))),
          h('div', { class: 'row' }, App.toggle(d, 'lockable', 'Lockable'), App.toggle(d, 'shower', 'Shower'), App.toggle(d, 'mirror', 'Mirror'), App.toggle(d, 'iron', 'Iron'), App.toggle(d, 'wifi', 'Wi-Fi')),
          App.field(d, 'notes', { label: 'Dressing room notes', type: 'textarea' })),
        App.card('Accommodation', null, App.grid(
          App.field(ho, 'standard', { label: 'Hotel standard', placeholder: '4-star or better' }), App.field(ho, 'singles', num('Single rooms')), App.field(ho, 'doubles', num('Twin / double rooms')),
          App.field(ho, 'nights', num('Nights')), App.field(ho, 'maxTravel', num('Max travel to venue (min)'))),
          h('div', { class: 'row' }, App.toggle(ho, 'breakfast', 'Breakfast included')),
          App.field(ho, 'notes', { label: 'Accommodation notes', type: 'textarea' })),
        App.card('Transport & parking', null,
          h('div', { class: 'row' }, App.toggle(tr, 'airport', 'Airport pickup')),
          App.grid(App.field(tr, 'vehicles', num('Vehicles')), App.field(tr, 'vehicleType', { label: 'Vehicle type' }),
            App.field(tr, 'car', num('Car spaces')), App.field(tr, 'van', num('Van spaces')), App.field(tr, 'truck', num('Truck spaces')),
            App.field(tr, 'loadIn', { label: 'Load-in access', type: 'textarea' })),
          App.field(tr, 'notes', { label: 'Transport notes', type: 'textarea' })),
        App.card('Hospitality notes', null, App.field(g, 'notes', { label: 'Section notes', type: 'textarea' })));
    },
    print(gig) {
      const g = gig.hospitality || {};
      const { catering: c = {}, dressing: d = {}, hotel: ho = {}, transport: tr = {} } = g;
      const party = (g.party || []).filter((x) => x.name || x.role);
      const facilities = [['lockable', 'Lockable'], ['shower', 'Shower'], ['mirror', 'Mirror'], ['iron', 'Iron'], ['wifi', 'Wi-Fi']].filter(([k]) => d[k]).map(([, l]) => l).join(', ');
      const out = (party.length ? `<h3>Travel party (${party.length})</h3>` + ptable(['Name', 'Role', 'Phone'], party.map((x) => [x.name, x.role, x.phone])) : '') +
        kv('Catering & drinks', [['People', c.people], ['Hot meals', c.meals], ['Meal time', c.mealTime], ['Vegetarian', c.vegetarian], ['Vegan', c.vegan], ['Gluten-free', c.glutenFree], ['Allergies', c.allergies], ['Drinks', c.drinks], ['Snacks', c.snacks], ['Notes', c.notes]]) +
        kv('Dressing rooms', [['Rooms', d.rooms], ['Seats', d.seats], ['Towels', d.towels], ['Facilities', facilities], ['Notes', d.notes]]) +
        kv('Accommodation', [['Standard', ho.standard], ['Single rooms', ho.singles], ['Twin / double rooms', ho.doubles], ['Nights', ho.nights], ['Max travel to venue (min)', ho.maxTravel], ['Breakfast included', ho.breakfast], ['Notes', ho.notes]]) +
        kv('Transport & parking', [['Airport pickup', tr.airport], ['Vehicles', tr.vehicles], ['Vehicle type', tr.vehicleType], ['Car spaces', tr.car], ['Van spaces', tr.van], ['Truck spaces', tr.truck], ['Load-in access', tr.loadIn], ['Notes', tr.notes]]);
      return out + (g.notes ? `<h3>Notes</h3><p>${nl(g.notes)}</p>` : '');
    },
  });

  const ROLES = ['Stagehand', 'Loader', 'Audio tech', 'Monitor tech', 'RF tech', 'LX tech', 'Rigger', 'Followspot op', 'Video tech', 'Backline tech', 'Runner', 'Forklift driver', 'Security', 'Stage manager'];
  const mkCrew = (a) => a.map((x) => ({ id: App.uid(), role: x[0], qty: x[1], call: x[2] || '', hours: x[3] || '', notes: x[4] || '' }));
  const CHANGEOVER = [['Stage manager', 1, '', '', 'Runs changeover'], ['Stagehand', 4, '', '', 'Stage load-in/out'], ['Loader', 2], ['Audio tech', 1], ['Monitor tech', 1], ['LX tech', 1], ['Backline tech', 2]];

  App.page({
    id: 'crew', title: 'Local Crew', order: 85, key: 'crew', printTitle: 'Local Crew',
    defaults: () => ({ rows: [], notes: '' }),
    festival: () => ({
      rows: mkCrew([['Stage manager', 1, '12:00', '10', 'Single point of contact'], ['Stagehand', 4, '12:00', '8'], ['Loader', 2, '12:00', '6'], ['Audio tech', 1, '12:00', '10'], ['Monitor tech', 1, '12:00', '10'], ['RF tech', 1, '12:00', '10'], ['LX tech', 1, '12:00', '10'], ['Backline tech', 1, '12:00', '10']]),
      notes: 'Crew to be in place for changeover; the schedule is tight, with 30 minutes between sets.',
    }),
    render(el, gig) {
      const c = gig.crew;
      c.rows ||= [];
      const t = App.table(c.rows, [
        { key: 'role', label: 'Role', list: ROLES }, { key: 'qty', label: 'Qty', type: 'number', width: '70px', min: 0 },
        { key: 'call', label: 'Call', type: 'time', width: '120px' }, { key: 'hours', label: 'Hours', type: 'number', width: '80px', min: 0, step: 0.5 }, { key: 'notes', label: 'Notes' },
      ], {
        newRow: () => ({ role: '', qty: 1, call: '', hours: '', notes: '' }), addLabel: 'Add crew', empty: 'No local crew requested.',
        extraButtons: h('button', { onclick: () => { c.rows.push(...mkCrew(CHANGEOVER)); App.save(); t.refresh(); } }, 'Festival changeover crew'),
      });
      el.append(App.card('Local crew', null,
        h('p', { class: 'muted hint' }, 'FOH and monitor engineers are requested on the ', App.link('audio', 'Audio → Consoles'), ' tab.'), t),
        App.card('Crew notes', null, App.field(c, 'notes', { label: 'Notes', type: 'textarea' })));
    },
    print(gig) {
      const c = gig.crew || {};
      const rs = (c.rows || []).filter((x) => x.role);
      if (!rs.length && !c.notes) return '';
      return (rs.length ? '<h3>Local crew</h3>' + ptable(['Role', 'Qty', 'Call', 'Hours', 'Notes'], rs.map((x) => [x.role, x.qty, x.call, x.hours, x.notes])) : '') +
        (c.notes ? `<h3>Notes</h3><p>${nl(c.notes)}</p>` : '');
    },
  });
})();
