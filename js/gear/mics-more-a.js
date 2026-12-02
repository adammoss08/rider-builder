'use strict';
App.GEAR.mics.push(
  // Audix
  { brand: 'Audix', model: 'OM2-S', kind: 'Dynamic', phantom: false, use: 'Vocal (hypercardioid)' },
  { brand: 'Audix', model: 'OM3-S', kind: 'Dynamic', phantom: false, use: 'Vocal (hypercardioid, on/off switch)' },
  { brand: 'Audix', model: 'OM6', kind: 'Dynamic', phantom: false, use: 'Vocal' },
  { brand: 'Audix', model: 'F50S', kind: 'Dynamic', phantom: false, use: 'Handheld vocal' },
  { brand: 'Audix', model: 'D7', kind: 'Dynamic', phantom: false, use: 'Kick / toms' },
  { brand: 'Audix', model: 'F9', kind: 'Condenser (small diaphragm)', phantom: true, use: 'Overheads' },
  { brand: 'Audix', model: 'ADX20i', kind: 'Condenser (small diaphragm)', phantom: true, use: 'Instrument' },
  { brand: 'Audix', model: 'ADX40', kind: 'Condenser (small diaphragm)', phantom: true, use: 'Overheads (hypercardioid)' },
  { brand: 'Audix', model: 'ADX40-HC', kind: 'Condenser (small diaphragm)', phantom: true, use: 'Overheads (hypercardioid)' },
  { brand: 'Audix', model: 'SCX25A', kind: 'Condenser (large diaphragm)', phantom: true, use: 'Studio / acoustic' },
  { brand: 'Audix', model: 'VX10', kind: 'Condenser (large diaphragm)', phantom: true, use: 'Studio vocal / instrument' },
  { brand: 'Audix', model: 'A131', kind: 'Condenser (large diaphragm)', phantom: true, use: 'Studio vocal' },
  { brand: 'Audix', model: 'A127', kind: 'Condenser (large diaphragm)', phantom: true, use: 'Omnidirectional reference' },
  { brand: 'Audix', model: 'M55', kind: 'Boundary', phantom: true, use: 'Ceiling / conferencing' },
  { brand: 'Audix', model: 'M65', kind: 'Boundary', phantom: true, use: 'Tabletop / installed' },
  { brand: 'Audix', model: 'M1255B', kind: 'Condenser (small diaphragm)', phantom: true, use: 'Boom / MicroBoom capsule' },
  { brand: 'Audix', model: 'HT2', kind: 'Headset', phantom: true, use: 'Headworn vocal' },

  // Audio-Technica
  { brand: 'Audio-Technica', model: 'PRO 31', kind: 'Dynamic', phantom: false, use: 'Vocal (XLR-XLR cable)' },
  { brand: 'Audio-Technica', model: 'PRO 31QTR', kind: 'Dynamic', phantom: false, use: 'Vocal (XLR-1/4 in cable)' },
  { brand: 'Audio-Technica', model: 'PRO 41', kind: 'Dynamic', phantom: false, use: 'Vocal' },
  { brand: 'Audio-Technica', model: 'PRO 61', kind: 'Dynamic', phantom: false, use: 'Vocal (hypercardioid)' },
  { brand: 'Audio-Technica', model: 'PRO 63', kind: 'Dynamic', phantom: false, use: 'Instrument' },
  { brand: 'Audio-Technica', model: 'PRO 35', kind: 'Clip-on instrument', phantom: true, use: 'Clip-on instrument (condenser)' },
  { brand: 'Audio-Technica', model: 'PRO 37', kind: 'Condenser (small diaphragm)', phantom: true, use: 'Acoustic instrument / overhead' },
  { brand: 'Audio-Technica', model: 'PRO 70', kind: 'Lavalier', phantom: true, use: 'Lavalier' },
  { brand: 'Audio-Technica', model: 'PRO 45', kind: 'Condenser (large diaphragm)', phantom: true, use: 'Ceiling / hanging' },

  // Sennheiser
  { brand: 'Sennheiser', model: 'e825-S', kind: 'Dynamic', phantom: false, use: 'Vocal (e 800 series)' },
  { brand: 'Sennheiser', model: 'ME 3', kind: 'Headset', phantom: true, use: 'Headworn' },
  { brand: 'Sennheiser', model: 'MKH 800 TWIN', kind: 'Shotgun', phantom: true, use: 'Shotgun / boom' },

  // Takstar
  { brand: 'Takstar', model: 'SM-8B', kind: 'Condenser (large diaphragm)', phantom: true, use: 'Studio vocal' },
  { brand: 'Takstar', model: 'SM-9', kind: 'Condenser (large diaphragm)', phantom: true, use: 'Studio / broadcast' },
  { brand: 'Takstar', model: 'CM-60', kind: 'Condenser (large diaphragm)', phantom: true, use: 'Studio / karaoke' },
  { brand: 'Takstar', model: 'CM-63', kind: 'Condenser (large diaphragm)', phantom: true, use: 'Studio / broadcast' },
  { brand: 'Takstar', model: 'PC-K850', kind: 'Condenser (large diaphragm)', phantom: true, use: 'Studio / karaoke' },
  { brand: 'Takstar', model: 'TAK35', kind: 'Condenser (large diaphragm)', phantom: true, use: 'Studio vocal' },
  { brand: 'Takstar', model: 'TAK55', kind: 'Condenser (large diaphragm)', phantom: true, use: 'Studio vocal' },
  { brand: 'Takstar', model: 'TA-68', kind: 'Dynamic', phantom: false, use: 'Vocal' },

  // Alctron
  { brand: 'Alctron', model: 'HSMC001 (MC 001)', kind: 'Condenser (large diaphragm)', phantom: true, use: 'Studio vocal (home studio)' },
  { brand: 'Alctron', model: 'HST-11A', kind: 'Condenser (large diaphragm)', phantom: true, use: 'Tube condenser (multi-pattern)' },
  { brand: 'Alctron', model: 'HSGT-2B', kind: 'Condenser (large diaphragm)', phantom: true, use: 'Tube condenser (multi-pattern)' },
  { brand: 'Alctron', model: 'CM6 MKII', kind: 'Condenser (large diaphragm)', phantom: true, use: 'Studio vocal' },
  { brand: 'Alctron', model: 'HST-01A', kind: 'Condenser (small diaphragm)', phantom: true, use: 'Pencil condenser (detachable capsule)' },
  { brand: 'Alctron', model: 'HRM-1', kind: 'Ribbon', phantom: false, use: 'Ribbon (bidirectional)' },
  { brand: 'Alctron', model: 'HRM-2', kind: 'Ribbon', phantom: false, use: 'Passive ribbon (transformer-coupled)' },
  { brand: 'Alctron', model: 'HRM-8B', kind: 'Ribbon', phantom: false, use: 'Ribbon (bidirectional)' },
  { brand: 'Alctron', model: 'HRM-14', kind: 'Ribbon', phantom: false, use: 'Ribbon (bidirectional)' },
  { brand: 'Alctron', model: 'HRM-15', kind: 'Ribbon', phantom: false, use: 'Ribbon (bidirectional)' },

  // Superlux
  { brand: 'Superlux', model: 'PRA268AH', kind: 'Condenser (small diaphragm)', phantom: true, use: 'Overheads (drum kit set)' },
  { brand: 'Superlux', model: 'PRA228A', kind: 'Condenser (small diaphragm)', phantom: true, use: 'Toms / snare (drum kit set)' },
  { brand: 'Superlux', model: 'PRA218A', kind: 'Condenser (large diaphragm)', phantom: true, use: 'Kick (drum kit set)' },
  { brand: 'Superlux', model: 'DRKA5C2', kind: 'Drum mic kit', phantom: true, use: '7-piece drum kit (condenser)' },
  { brand: 'Superlux', model: 'DRK-F5H3', kind: 'Drum mic kit', phantom: true, use: '8-piece drum kit (dynamic + condenser)' },

  // Yamaha
  { brand: 'Yamaha', model: 'DSU50', kind: 'Condenser (small diaphragm)', phantom: true, use: 'Stereo acoustic drum kit capture' },

  // JTS
  { brand: 'JTS', model: 'NX-6', kind: 'Dynamic', phantom: false, use: 'Instrument' },
  { brand: 'JTS', model: 'NX-2', kind: 'Dynamic', phantom: false, use: 'Bass amp / kick (supercardioid)' },
  { brand: 'JTS', model: 'CX-505', kind: 'Condenser (small diaphragm)', phantom: true, use: 'Drums' },
  { brand: 'JTS', model: 'CX-506', kind: 'Condenser (small diaphragm)', phantom: true, use: 'Drums' },
  { brand: 'JTS', model: 'CX-516', kind: 'Condenser (small diaphragm)', phantom: true, use: 'Instrument (supercardioid)' },
  { brand: 'JTS', model: 'CX-500', kind: 'Condenser (small diaphragm)', phantom: true, use: 'Instrument (omni)' },
  { brand: 'JTS', model: 'CX-500F', kind: 'Condenser (small diaphragm)', phantom: true, use: 'Instrument (omni)' },
  { brand: 'JTS', model: 'TX-9', kind: 'Condenser (small diaphragm)', phantom: true, use: 'Acoustic instruments / drums / choir' },
  { brand: 'JTS', model: 'NXB-5M', kind: 'Drum mic kit', phantom: true, use: '5-piece drum kit (NX + CX mics)' },
  { brand: 'JTS', model: 'NXB-8M', kind: 'Drum mic kit', phantom: true, use: '8-piece drum kit (NX + CX mics)' },

  // Phenyx Pro
  { brand: 'Phenyx Pro', model: 'PM-25', kind: 'Dynamic', phantom: false, use: 'Vocal' },
  { brand: 'Phenyx Pro', model: 'PM-25S', kind: 'Dynamic', phantom: false, use: 'Vocal' },
  { brand: 'Phenyx Pro', model: 'PM-26', kind: 'Dynamic', phantom: false, use: 'Vocal (supercardioid)' },
  { brand: 'Phenyx Pro', model: 'PM-26S', kind: 'Dynamic', phantom: false, use: 'Vocal (supercardioid)' },
  { brand: 'Phenyx Pro', model: 'PDM35', kind: 'Condenser (small diaphragm)', phantom: true, use: 'Overheads' },
  { brand: 'Phenyx Pro', model: 'PDM-36', kind: 'Boundary', phantom: true, use: 'Kick drum (boundary)' }
);
