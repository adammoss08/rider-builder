'use strict';
App.css(`
.pg-conditions .chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.pg-conditions .chips button[aria-pressed="true"]{background:var(--accent);color:#000}
.pg-conditions details.sec{border:1px solid var(--border,#333);border-radius:8px;margin:8px 0;padding:6px 10px}
.pg-conditions details.sec summary{cursor:pointer;font-weight:600;padding:4px 0}
.pg-conditions .sec .badge{font-weight:400;font-size:.85em;margin-left:8px}
.pg-conditions .lists{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin:8px 0}
.pg-conditions .lists textarea{width:100%}
`);
(() => {
  const h = App.h;
  const GROUPS = ['General', 'Audio', 'Stage', 'Backline', 'Lighting', 'Video', 'Power'];
  const BUCKETS = [['required', 'Required'], ['preferred', 'Preferred'], ['approval', 'By approval only'], ['notAccepted', 'Not accepted']];
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  // [group, title, core, required, preferred, approval, notAccepted]
  const S = [
    ['General', 'Advancing & contacts', 1,
      ['A named production contact on each side, with mobile numbers, is confirmed before the show date.', 'Technical advance is completed at least 14 days before load-in.', 'Any change to the schedule, venue or crew is sent in writing.'],
      ['One shared document or thread for all advance details.'],
      ['Changes to this rider inside 72 hours of load-in.'], ['Advance details agreed only by verbal message on the day.']],
    ['General', 'Schedule & load-in', 1,
      ['A written day schedule is agreed in advance and issued to all crew.', 'Load-in access, dock height and distance to stage are confirmed in advance.', 'Safe vehicle parking close to the load-in point is provided for the touring party.', 'Local crew are on site and ready at the agreed call time.'],
      ['Load-in begins at least 4 hours before doors.', 'Forklift or trolleys available at the dock.'],
      ['Late load-in that shortens soundcheck.'], ['Load-in through public areas while the venue is open.']],
    ['General', 'Changeover', 1,
      ['Changeover time between acts is confirmed in advance and respected by all parties.', 'Support acts share the stage plot and backline where agreed.', 'A stage manager coordinates each changeover.'],
      ['Headline equipment pre-set and covered behind the support act.'],
      ['Shortened changeovers where extra patch or line changes are needed.'], ['Support acts moving or unplugging headline equipment without approval.']],
    ['General', 'Soundcheck & line check', 1,
      ['Soundcheck time is allocated in the schedule and protected from other works.', 'Stage is clear, powered and fully set before soundcheck.', 'The house system is on and tuned before the engineer arrives.'],
      ['Full soundcheck of at least 45 minutes.', 'Line check for any act without a soundcheck.'],
      ['Soundcheck during doors or with the audience present.'], ['Cancelling soundcheck without notice.']],
    ['General', 'Curfew & SPL limits', 1,
      ['Venue curfew and any noise or SPL limit are advised in writing during advance.', 'Any SPL measurement point and method is stated in advance.', 'Production is told of any limit before soundcheck, not during the show.'],
      ['SPL limits that allow a full-range show at the FOH position.'],
      ['Reducing set length or volume mid-show, other than for safety.'], ['Unannounced noise limits applied to the show.']],
    ['General', 'Health & safety / WHS', 1,
      ['The venue provides a site induction, emergency plan and a first-aid point.', 'All work follows the venue WHS procedures and relevant state or territory laws.', 'Work at height is done by trained crew with suitable equipment.', 'Walkways, exits and fire equipment are kept clear.'],
      ['A named safety contact at the venue during the whole event.'],
      ['Any rigging or pyro not in the advance.'], ['Unsafe work or uninducted persons on stage or in the rig.']],
    ['General', 'Weather & outdoor stages', 0,
      ['Outdoor stages have a roof or cover that keeps equipment and performers dry.', 'A weather plan and the person with authority to stop the show are named in advance.', 'Wind and lightning limits for the stage and rig are advised.'],
      ['Side and rear covering against wind and rain.', 'Dry, non-slip stage deck.'],
      ['Performing in rain with exposed electrical equipment.'], ['Operating in conditions the venue deems unsafe.']],
    ['General', 'Hospitality summary', 0,
      ['Hospitality details are in the Hospitality section of this rider.', 'A lockable, clean dressing room is available from load-in.', 'Hot meals and drinking water are provided for the touring party.'],
      ['Dressing rooms close to the stage.'], ['Changes to hospitality inside 48 hours of the show.'], []],
    ['General', 'Guest list & passes', 0,
      ['The guest list is submitted to the venue before the agreed cut-off.', 'Working passes are issued for all touring crew at check-in.'],
      ['One named contact to manage guest list changes on the day.'], ['Extra guests added after cut-off.'], ['Guests in the backstage or stage area without a pass.']],
    ['General', 'Recording & broadcast', 0,
      ['Any audio, video, photo or broadcast recording of the show is approved in writing in advance.', 'Broadcast crew coordinate positions with the production manager.'],
      ['A clean feed or split for approved recordings.'], ['Any recording or streaming not in the advance.'], ['Unapproved recording or streaming.']],
    ['General', 'Merch', 0,
      ['Merch space is agreed in advance, with power and lighting.', 'Venue commission, if any, is stated in advance.'],
      ['A merch position close to the main exit.'], ['Merch sales by anyone other than the touring party.'], []],
    ['Audio', 'PA system', 1,
      ['A professional line-array or equivalent PA, suited to the room and the audience size.', 'The PA covers the full audience evenly, with no major dead or loud spots.', 'The system is rigged, aligned and tuned before soundcheck.', 'A system technician is present for the whole show.'],
      ['Subwoofers in a cardioid or controlled layout.', 'Delay or fill speakers for deep rooms.'],
      ['Cluster or distributed systems.'], ['Systems with audible hum, hiss or faults.']],
    ['Audio', 'FOH position', 1,
      ['The FOH position is in the main audience area, centred and in line with the PA.', 'It is level, with a clear sight line to the stage, and has room for the console, rack and engineer.', 'A cable path from stage to FOH is clear and protected.'],
      ['FOH at roughly two thirds of the room depth.'],
      ['FOH under a balcony or at the side.'], ['FOH in a booth or behind glass.']],
    ['Audio', 'Monitor world', 1,
      ['A monitor system with a mix for each performer, as set out in the audio section.', 'Wedges or side fills as specified, tested before soundcheck.', 'A monitor position at the side of the stage with a clear view of the stage.'],
      ['A dedicated monitor engineer for the headline act.'],
      ['Shared monitor mixes.'], ['Monitors with feedback or faults.']],
    ['Audio', 'Microphones & stands', 1,
      ['Microphones and stands are as listed on the input list and are in working order.', 'Stands are sturdy, with boom arms where needed.', 'Spare microphones and cables are on site.'],
      ['Current professional models from major manufacturers.'],
      ['Substitute microphones agreed with the engineer in advance.'], ['Damaged, noisy or unlabelled microphones.']],
    ['Audio', 'RF & wireless', 0,
      ['Wireless frequencies are coordinated for the venue and area, with the local licence in place.', 'Venue wireless systems are advised in advance.', 'Antennas have a clear sight line to the stage.'],
      ['A wireless engineer for large events.', 'Fresh batteries each show.'],
      ['Use of frequency bands outside those agreed.'], ['Unlicensed or unscanned wireless use.']],
    ['Audio', 'Comms & shout', 0,
      ['Production comms link FOH, monitors, stage and lighting.', 'A talkback microphone to the stage and monitor positions.'],
      ['Wired intercom with a belt pack for each key person.'], ['Radios on the same channel as the venue crew.'], []],
    ['Audio', 'Power for audio', 1,
      ['Clean power for audio, separate from lighting and other equipment.', 'Power is available at FOH, monitors and stage, and is tested before load-in.', 'A dedicated, safe earth with no ground loops.'],
      ['A separate, isolated supply for audio.'],
      ['Shared supply where an isolation or filter is fitted.'], ['Audio power taken from dimmer or motor circuits.']],
    ['Stage', 'Stage size & surface', 1,
      ['The stage matches the size in the stage plot, is level, firm and clean.', 'The stage deck is safe, with a non-slip finish.', 'The stage is built and checked by venue staff before load-in.'],
      ['Stage height that suits sight lines in the room.'],
      ['Smaller stages with a changed plot.'], ['Stages with damaged or wet decks.']],
    ['Stage', 'Risers & stairs', 1,
      ['Risers are as specified, sturdy, level and fitted with a skirt and a safe edge.', 'Stairs with handrails are provided where the stage is above 1 m.', 'Drum and keyboard risers are stable and do not move or resonate.'],
      ['Carpeted or matted risers.'], ['Substitute risers of different sizes.'], ['Risers without safety rails where required.']],
    ['Stage', 'Masking & backdrop', 0,
      ['Stage masking or drapes hide backstage and equipment from the audience.', 'A backdrop or banner can be flown or hung safely.', 'Drapes are flame-retardant, and a certificate is available on request.'],
      ['Black masking on all sides.'], ['Hanging of drops or banners from the rig.'], ['Drapes that are damaged or lack a flame-retardant rating.']],
    ['Stage', 'Wings & storage', 0,
      ['Covered, dry space beside the stage for cases and equipment.', 'Clear and safe access between the stage, dressing rooms and loading dock.'],
      ['A secure area for valuable equipment.'], ['Shared wing space with another act.'], ['Wings blocked by other equipment.']],
    ['Stage', 'Barrier & pit', 0,
      ['A front-of-stage barrier or pit is provided where the audience is at the stage edge.', 'Trained security staff work in the pit during the show.', 'Medical and emergency exits are accessible to the pit.'],
      ['A pit width of at least 1.5 m.'], ['Open stage fronts with no barrier.'], ['Barriers that are unsafe or not secured.']],
    ['Backline', 'Backline condition & spares', 1,
      ['All backline equipment is clean, working and fit for professional use.', 'The items, models and quantities match the backline section.', 'Spare strings, skins, sticks, cables and fuses are available.', 'Backline is on stage and set before soundcheck.'],
      ['Gear from known professional hire companies.'],
      ['Substitute models agreed in advance.'], ['Equipment with damage, noise or missing parts.']],
    ['Backline', 'Tuning & techs', 0,
      ['A qualified backline technician is present from load-in until the end of the show.', 'The tech tunes and checks equipment before soundcheck and between acts.'],
      ['A tech for each of drums and guitars.'], ['Unsupervised changes to the backline.'], []],
    ['Lighting', 'Lighting rig & control', 1,
      ['The lighting rig and console match the lighting section, or an approved alternative.', 'The rig is hung, focused and working before soundcheck.', 'A qualified lighting technician is present from load-in to load-out.', 'All rigging is done by qualified crew and within the safe working loads.'],
      ['The lighting designer has sight lines to the stage from FOH.', 'A console at FOH with a clear view of the stage.'],
      ['Substitute fixtures or consoles.'], ['Unsafe or untagged rigging, or faulty fixtures.']],
    ['Lighting', 'Haze & effects', 0,
      ['Haze, fog, strobe, laser or pyro are stated in advance, and approved by the venue.', 'Smoke and fire detectors are isolated only under venue supervision.', 'A warning is shown for strobe or flashing lights.'],
      ['Water-based haze fluid.'], ['Any effect not in the advance.'], ['Effects that set off alarms or reduce safety.']],
    ['Video', 'LED / IMAG', 0,
      ['LED screens or projection are as in the production section, with a qualified operator.', 'Cameras for IMAG have a clear sight line, and positions are agreed in advance.', 'Screens and cables are protected from the weather and from crowd contact.'],
      ['A video director and a camera operator for each camera.'], ['Substitute screen sizes or pixel pitch.'], ['Screens with dead panels or visible faults.']],
    ['Power', 'Electrical supply & earthing', 1,
      ['Power is sized for the load listed in this rider, and is installed to AS/NZS 3000 or the local standard by a licensed electrician.', 'Distribution boards are fitted with RCD protection and are tested and tagged.', 'The electrician is on site during load-in and the show.', 'A safe earth, with proper protection against ground faults.'],
      ['Separate supplies for audio, lighting and video.'],
      ['Generator power with a fitted RCD.'], ['Unprotected or untested power; overloaded or damaged cables.']],
  ];
  const mk = ([group, title, core, required, preferred, approval, notAccepted]) =>
    ({ id: slug(title), group, title, include: !!core, required: [...required], preferred: [...preferred], approval: [...approval], notAccepted: [...notAccepted] });

  const defaults = () => ({ sections: S.map(mk) });
  const festival = () => {
    const d = defaults();
    d.sections.forEach((s) => { s.include = true; });
    const set = (id, o) => Object.assign(d.sections.find((s) => s.id === id), o);
    set('changeover', {
      required: ['Changeover between acts is 30 minutes or less, as set in the festival schedule.', 'The headline act is pre-set and covered behind the act before it.', 'A stage manager runs every changeover to the clock.', 'Shared backline and the festival drum and amp set are confirmed before the show.'],
      preferred: ['Turntable, rolling risers or a second stage to speed up changes.'],
      approval: ['Headline changeovers shorter than 30 minutes, or with extra patch changes.'],
      notAccepted: ['Support acts moving or unplugging headline equipment without approval.'],
    });
    set('curfew-spl-limits', {
      required: ['The festival curfew and the headline set start and end times are in the written schedule.', 'SPL limits and the measurement point are advised in writing in advance.', 'Production is told of any change to the curfew by the stage manager, not during the set.', 'Any time lost before the set does not reduce the headline act’s set length without agreement.'],
      preferred: ['An SPL limit that allows a full-range festival show at FOH.'],
      approval: ['Shortening the set or lowering the level mid-show, other than for safety.'],
      notAccepted: ['Cutting power or the PA without warning, except in an emergency.'],
    });
    return d;
  };

  function render(el, gig) {
    gig.conditions ||= { sections: [] };
    const secs = (gig.conditions.sections ||= []);
    let filter = 'All';
    const open = new Set();
    const root = h('div');
    el.append(root);
    const groups = () => [...new Set([...GROUPS, ...secs.map((s) => s.group).filter(Boolean)])];
    const cnt = (g) => { const l = secs.filter((s) => g === 'All' || s.group === g); return `${l.filter((s) => s.include).length} / ${l.length} included`; };
    const setAll = (fn) => { secs.forEach((s) => { s.include = fn(s); }); App.save(); draw(); };
    const coreIds = new Set(S.filter((x) => x[2]).map((x) => slug(x[1])));

    function secCard(s) {
      for (const [k] of BUCKETS) if (!Array.isArray(s[k])) s[k] = [];
      const badge = h('span', { class: 'badge muted' }, s.include ? 'Included' : 'Not included');
      const d = h('details', { class: 'sec', open: open.has(s.id), ontoggle: () => (d.open ? open.add(s.id) : open.delete(s.id)) },
        h('summary', {}, s.title || 'Untitled section', badge),
        App.toggle(s, 'include', 'Include in rider', (v) => { badge.textContent = v ? 'Included' : 'Not included'; drawChips(); }),
        s.custom ? App.grid(App.field(s, 'title', { label: 'Section title' }), App.field(s, 'group', { label: 'Group', list: groups() })) : null,
        h('div', { class: 'lists' }, BUCKETS.map(([k, label]) => h('label', { class: 'field' }, h('span', { class: 'lbl' }, label + ' (one per line)'),
          h('textarea', { rows: 5, 'aria-label': `${s.title} ${label}`, oninput: (e) => { s[k] = e.target.value.split('\n'); App.save(); } }, s[k].join('\n'))))),
        s.custom ? h('button', { class: 'danger', onclick: () => { if (confirm('Delete this section?')) { secs.splice(secs.indexOf(s), 1); App.save(); draw(); } } }, 'Delete section') : null);
      return d;
    }

    const chipBox = h('div', { class: 'chips' });
    function drawChips() {
      chipBox.replaceChildren(...['All', ...groups()].map((g) => h('button', { 'aria-pressed': String(filter === g), onclick: () => { filter = g; draw(); } }, `${g} ${cnt(g)}`)));
    }
    function draw() {
      drawChips();
      const shown = secs.filter((s) => filter === 'All' || s.group === filter);
      root.replaceChildren(
        App.card('Technical conditions', 'Tick the clauses that apply. Edit the wording freely. Only included sections are printed.',
          chipBox,
          h('div', { class: 'qp' },
            h('button', { onclick: () => setAll(() => true) }, 'All on'), h('button', { onclick: () => setAll(() => false) }, 'All off'),
            h('button', { onclick: () => setAll((s) => coreIds.has(s.id)) }, 'Core only'))),
        ...(shown.length ? shown.map(secCard) : [h('p', { class: 'muted' }, 'No sections in this group.')]),
        h('button', { onclick: () => { const id = App.uid(); secs.push({ id, custom: true, group: filter === 'All' ? 'General' : filter, title: 'New section', include: true, required: [], preferred: [], approval: [], notAccepted: [] }); open.add(id); App.save(); draw(); } }, '+ Add your own section'));
    }
    draw();
  }

  function print(gig) {
    const secs = (gig.conditions?.sections || []).filter((s) => s.include);
    if (!secs.length) return '';
    const gs = [...new Set(secs.map((s) => s.group || 'Other'))].sort((a, b) => (GROUPS.indexOf(a) + 1 || 99) - (GROUPS.indexOf(b) + 1 || 99));
    return gs.map((g) => `<h3>${App.esc(g)}</h3>` + secs.filter((s) => (s.group || 'Other') === g).map((s) => {
      const lists = BUCKETS.map(([k, label]) => {
        const items = (s[k] || []).map((x) => String(x).trim()).filter(Boolean);
        return items.length ? `<p><strong>${label}</strong></p><ul>${items.map((x) => `<li>${App.esc(x)}</li>`).join('')}</ul>` : '';
      }).join('');
      return `<div class="p-cond"><p><strong>${App.esc(s.title)}</strong></p>${lists}</div>`;
    }).join('')).join('');
  }

  App.page({ id: 'conditions', title: 'Technical Conditions', order: 90, key: 'conditions', defaults, festival, render, print, printTitle: 'Technical Conditions' });
})();
