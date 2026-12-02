'use strict';
// Gap-fill rows for consoles, stageboxes, DIs and wireless mics. Only models checked against a source or well known; skips anything already listed in the source files.
App.GEAR.consoles.push(
  { brand: 'Midas', model: 'HD96-24', kind: 'Digital console', family: 'Midas HD', io: '', notes: '' },
  { brand: 'Midas', model: 'HD96-AIR', kind: 'Digital console', family: 'Midas HD', io: '', notes: '' },
  { brand: 'Midas', model: 'PRO2C', kind: 'Digital console', family: 'Midas PRO', io: '', notes: '' },
  { brand: 'Midas', model: 'M32C', kind: 'Digital console', family: 'Midas M32', io: '', notes: '' },
  { brand: 'Midas', model: 'M32R Live', kind: 'Digital console', family: 'Midas M32', io: '', notes: '' },
  { brand: 'Avid', model: 'S6L-16C', kind: 'Digital console', family: 'Avid S6L', io: '', notes: '' },
  { brand: 'Avid', model: 'Mix Rack', kind: 'Rack / stagebox mixer', family: 'Avid VENUE', io: '', notes: 'VENUE I/O and DSP rack' },
  { brand: 'Avid', model: 'D-Show', kind: 'Digital console', family: 'Avid VENUE', io: '', notes: 'Legacy VENUE' },
  { brand: 'Yamaha', model: 'M7CL-48ES', kind: 'Digital console', family: 'Yamaha M7CL', io: '', notes: '' },
  { brand: 'Yamaha', model: '01V96i', kind: 'Digital console', family: 'Yamaha 01V96', io: '', notes: 'Legacy' },
  { brand: 'Allen & Heath', model: 'dLive DM32', kind: 'Engine / surface', family: 'A&H dLive', io: '', notes: '' },
  { brand: 'Allen & Heath', model: 'iLive-R72', kind: 'Rack / stagebox mixer', family: 'A&H iLive', io: '', notes: 'iLive rack engine' },
  { brand: 'Allen & Heath', model: 'iLive-C32', kind: 'Engine / surface', family: 'A&H iLive', io: '', notes: 'iLive control surface' },
  { brand: 'PreSonus', model: 'StudioLive 16.4.2AI', kind: 'Digital console', family: 'PreSonus StudioLive', io: '', notes: '' },
  { brand: 'PreSonus', model: 'StudioLive 24.4.2AI', kind: 'Digital console', family: 'PreSonus StudioLive', io: '', notes: '' },
  { brand: 'PreSonus', model: 'StudioLive 32.4.2AI', kind: 'Digital console', family: 'PreSonus StudioLive', io: '', notes: '' },
  { brand: 'Mackie', model: 'Onyx 1220i', kind: 'Analogue console', family: 'Mackie Onyx', io: '', notes: '' },
  { brand: 'Mackie', model: 'Onyx 1620i', kind: 'Analogue console', family: 'Mackie Onyx', io: '', notes: '' },
);

App.GEAR.stageboxes.push(
  { brand: 'Midas', model: 'DL152', kind: 'Stagebox', family: 'Midas DL', io: '24 out', notes: 'AES50, dual redundant' },
  { brand: 'Midas', model: 'DL153', kind: 'Stagebox', family: 'Midas DL', io: '16×8', notes: 'AES50' },
  { brand: 'Midas', model: 'DL154', kind: 'Stagebox', family: 'Midas DL', io: '8×16', notes: 'AES50, 8 Midas mic pre' },
  { brand: 'Midas', model: 'DL155', kind: 'Stagebox', family: 'Midas DL', io: '16×16', notes: 'AES50, 8 Midas mic pre, AES3 out' },
  { brand: 'Yamaha', model: 'SB168-ES', kind: 'Stagebox', family: 'Yamaha', io: '16×8', notes: 'Dante-capable stagebox' },
);

App.GEAR.dis.push(
  { brand: 'Radial', model: 'J48 Stereo', kind: 'Stereo DI', phantom: true, use: 'Stereo keys / playback' },
  { brand: 'Palmer', model: 'PAN 08', kind: 'Active DI', phantom: true, use: '4-ch line isolation' },
);

App.GEAR.wirelessMics.push(
  { brand: 'Sennheiser', model: 'EM 100 G4', kind: 'Receiver', band: '', notes: '100 series rack receiver' },
  { brand: 'Sennheiser', model: 'SK 300 G4-RC', kind: 'Bodypack transmitter', band: '', notes: '300 series' },
  { brand: 'Sennheiser', model: 'SKM 300 G4-S', kind: 'Handheld transmitter', band: '', notes: '300 series' },
  { brand: 'Sennheiser', model: 'EK 500 G4', kind: 'Receiver', band: '', notes: '500 series diversity receiver' },
  { brand: 'Sennheiser', model: 'SKP 500 G4', kind: 'Plug-on transmitter', band: '', notes: '500 series' },
  { brand: 'Shure', model: 'UR4D+', kind: 'Receiver', band: '', notes: 'Dual-ch' },
  { brand: 'Shure', model: 'GLXD14+', kind: 'Bodypack transmitter', band: '', notes: 'GLX-D+ series' },
  { brand: 'Line 6', model: 'Relay G30', kind: 'Digital guitar system', band: '', notes: '' },
  { brand: 'AKG', model: 'DMS800', kind: 'System (combo set)', band: '', notes: 'Digital wireless' },
  { brand: 'AKG', model: 'DMS700', kind: 'System (combo set)', band: '', notes: 'Digital wireless' },
  { brand: 'AKG', model: 'WMS40 Mini Dual', kind: 'System (combo set)', band: '', notes: 'Dual-ch compact' },
  { brand: 'Lectrosonics', model: 'UCR411A', kind: 'Receiver', band: '', notes: '' },
  { brand: 'Lectrosonics', model: 'UM400a', kind: 'Bodypack transmitter', band: '', notes: '' },
);
