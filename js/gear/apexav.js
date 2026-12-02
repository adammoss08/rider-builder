'use strict';
// ApexAV's own gear: the starting inventory. Edit it in the app (home screen → ApexAV gear);
// edits are saved in the browser and replace this list. `list` = which picker it appears in (see App.GEAR_LISTS).
App.APEX_GEAR = [
  { list: 'mics', brand: 'Behringer', model: 'BC1200 kick mic', kind: 'Dynamic', phantom: false, use: 'Kick — from the BC1200 7-piece drum kit' },
  { list: 'mics', brand: 'Behringer', model: 'BC1200 snare/tom mic', kind: 'Clip-on instrument', phantom: false, use: 'Snare / toms — 4 in the BC1200 kit' },
  { list: 'mics', brand: 'Behringer', model: 'BC1200 overhead condenser', kind: 'Condenser (small diaphragm)', phantom: true, use: 'Overheads — 2 in the BC1200 kit' },
  { list: 'mics', brand: 'Behringer', model: 'XM1800S', kind: 'Dynamic', phantom: false, use: 'Vocal, on/off switch' },
  { list: 'mics', brand: 'Neewer', model: 'NW-410', kind: 'Condenser (small diaphragm)', phantom: true, use: 'Pencil condenser pair' },
  { list: 'mics', brand: '', model: 'Rifle (shotgun) mic', kind: 'Shotgun', use: 'Unbranded' },
  { list: 'dis', brand: 'Behringer', model: 'Ultra-DI DI120', kind: 'Active DI', phantom: true, use: 'Battery or 18–48 V phantom' },
  { list: 'wirelessMics', brand: 'Phenyx Pro', model: 'PTU-5200U', kind: 'System (combo set)', band: '', notes: '4 handheld vocal mics' },
  { list: 'speakers', brand: 'LD Systems', model: 'ICOA 12 A', kind: 'Powered PA speaker', notes: '12" coaxial, active' },
  { list: 'consoles', brand: 'Behringer', model: 'X32 Rack', kind: 'Rack / stagebox mixer', family: 'Behringer', io: '16 in / 8 out local', notes: '' },
];
