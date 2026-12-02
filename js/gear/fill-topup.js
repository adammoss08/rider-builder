'use strict';
// Final top-up pass. Rows are skipped if brand+model already exists; missing lists are created.
(function () {
  const add = (list, rows) => { const L = (App.GEAR[list] ||= []); const seen = new Set(L.map(r => (r.brand + ' ' + r.model).toLowerCase())); for (const r of rows) { const k = (r.brand + ' ' + r.model).toLowerCase(); if (!seen.has(k)) { seen.add(k); L.push(r); } } };
  // m(brand, kind, ['Model|note', ...], extra fields)
  const m = (brand, kind, arr, extra) => arr.map(s => { const [model, notes] = s.split('|'); const r = { brand, model, kind, ...extra }; if (notes !== undefined || !extra || !('use' in extra)) r.notes = notes || ''; return r; });

  add('fixtures', [
    ...m('Ayrton', 'Profile', ['Perseo-S', 'Perseo Profile', 'Khamsin', 'Khamsin-S', 'Diablo', 'Diablo-S', 'Domino', 'Domino-S', 'Domino LT', 'Cobra', 'Ghibli', 'Huracan', 'Huracan-X', 'Huracan LT', 'Karif', 'Levante', 'Rivale', 'Bora']),
    ...m('Ayrton', 'Hybrid', ['Perseo Beam']),
    ...m('Ayrton', 'Spot', ['Mistral', 'Mistral-S']),
    ...m('Ayrton', 'Wash', ['Zonda 3 FX', 'Zonda 9 FX', 'Argo 6 FX', 'Argo 3', 'Kyalami']),
    ...m('Ayrton', 'LED panel / matrix', ['MagicPanel FX', 'MagicPanel 602', 'MagicPanel-R']),
    ...m('Ayrton', 'Pixel batten / LED bar', ['MagicBlade FX', 'MagicBlade-R']),
    ...m('Ayrton', 'Wash', ['MagicDot-R', 'MagicRing-R']),
    ...m('Robert Juliat', 'Follow spot', ['Lancelot', 'Merlin', 'Victor', 'Ivanhoe', 'Korrigan', 'Super Korrigan', 'Foxie']),
    ...m('Robert Juliat', 'Profile', ['Cyrano']),
    ...m('Robert Juliat', 'Cyc / flood', ['Dalis 860', 'Dalis 862']),
    ...m('Chroma-Q', 'Pixel batten / LED bar', ['Color Force II 12', 'Color Force II 48', 'Color Force II 72']),
    ...m('Chroma-Q', 'Wash', ['Color Block 2', 'Color Block DB4', 'Studio Force II']),
    ...m('Selecon', 'Profile', ['Pacific 14-35', 'Pacific 23-50', 'Pacific 12-28', 'Pacific 90', 'Pacific 45', 'PLprofile1', 'SPX']),
    ...m('Selecon', 'Fresnel', ['PLfresnel4', 'Rama Fresnel']),
    ...m('Selecon', 'Cyc / flood', ['PLcyc1']),
    ...m('SGM', 'Strobe', ['Q-7', 'Q-8', 'Q-10', 'X-5']),
    ...m('SGM', 'Wash', ['P-5', 'P-6', 'P-10', 'G-7 Wash']),
    ...m('SGM', 'Spot', ['G-7 Spot']),
    ...m('SGM', 'Beam', ['G-7 Beam']),
    ...m('Strand', 'Ellipsoidal / profile (static)', ['Patt 23', 'SL Leko']),
    ...m('Strand', 'Fresnel', ['Patt 743']),
    ...m('Strand', 'Cyc / flood', ['Coda 500']),
    ...m('Altman', 'Ellipsoidal / profile (static)', ['Shakespeare', '360Q']),
    ...m('Altman', 'Fresnel', ['65Q']),
    ...m('Lycian', 'Follow spot', ['1290 XLT', '1293', 'M2']),
    ...m('Strong', 'Follow spot', ['Super Trouper II', 'Gladiator']),
    ...m('Kvant', 'Laser', ['Clubmax', 'Spectrum', 'Atom']),
    ...m('X-Laser', 'Laser', ['Mobile Beat']),
  ]);

  add('lxConsoles', [
    ...m('Jands', 'Console', ['Vista T2', 'Vista T4', 'Vista S1', 'Vista S3', 'Vista I3', 'Vista M1', 'Vista L5', 'Stage CL', 'Event 408', 'Event 416']),
    ...m('LSC', 'Console', ['Clarity', 'Mantra Mini', 'Mantra Lite']),
    ...m('Strand', 'Console', ['NEO', 'Palette', 'Light Palette']),
    ...m('Martin', 'Console', ['M1', 'M2GO', 'M6']),
    ...m('Chauvet DJ', 'Console', ['Obey 40', 'Obey 70']),
    ...m('Lightshark', 'Console', ['LS-1', 'LS-Core']),
    ...m('Pangolin', 'Software / PC', ['Beyond|Laser show software']),
  ]);

  add('lxControl', [
    ...m('Jands', 'Dimmer', ['HP12']),
    ...m('LSC', 'Dimmer', ['GenVI']),
    ...m('Pathway Connectivity', 'Node', ['Pathport Octo', 'Pathport Quattro', 'Pathport Duo']),
    ...m('Pharos', 'Node', ['LPC', 'TPC']),
    ...m('Eurotruss', 'Truss', ['FD34', 'FD33', 'FD44', 'FD43']),
    ...m('Global Truss', 'Truss', ['F34', 'F33', 'F44', 'F44P', 'SQ4109']),
    ...m('Litec', 'Truss', ['QX30SA', 'QX40SA']),
    ...m('Liftket', 'Motor / hoist', ['250 kg', '500 kg', '1000 kg']),
    ...m('Chainmaster', 'Motor / hoist', ['D8+ 500 kg', 'D8+ 1000 kg']),
    ...m('Verlinde', 'Motor / hoist', ['Stagemaker SR5', 'Stagemaker SR10']),
  ]);

  add('atmos', [
    ...m('Le Maitre', 'Hazer', ['MVS Hazer', 'Neutron XS', 'Radiance Hazer']),
    ...m('Le Maitre', 'Low fog', ['LSG Mk II']),
    ...m('Le Maitre', 'Fogger', ['G300']),
    ...m('Smoke Factory', 'Hazer', ['Tour-Hazer II']),
    ...m('Hazebase', 'Hazer', ['base*hazer pro', 'base*classic', 'base*one']),
    ...m('Hazebase', 'Low fog', ['base*ground']),
    ...m('Galaxis', 'Fogger', ['G-Fog']),
  ]);

  add('sfx', [
    ...m('Magic FX', 'CO2', ['ECO Jet', 'Smoke Jet']),
    ...m('Magic FX', 'Confetti / streamer', ['Stadium Shot', 'Powershot']),
    ...m('Magic FX', 'Flame', ['Flamejet']),
    ...m('Magic FX', 'Spark machine (cold spark)', ['Sparkular']),
  ]);

  add('video', [
    ...m('Absen', 'LED panel', ['PL2.5 Pro', 'PL3.9 Pro', 'A27 Pro']),
    ...m('INFiLED', 'LED panel', ['ER2.6', 'ER3.9', 'AR3.9', 'DB2.6']),
    ...m('Unilumin', 'LED panel', ['Upad III', 'Upad IV', 'Usurface', 'Uslim']),
    ...m('Leyard', 'LED panel', ['CLM', 'TWA']),
    ...m('ROE Visual', 'LED panel', ['Black Pearl BP2V2', 'Black Pearl BP3', 'Black Onyx BO3', 'Black Marble BM4', 'Ruby RB2.3', 'Carbon CB5 MKII', 'Carbon CB8', 'Vanish V8']),
    ...m('Brompton', 'LED processor', ['Tessera SX40', 'Tessera S8', 'Tessera S4', 'Tessera M2', 'Tessera R2+']),
    ...m('Green Hippo', 'Media server', ['Hippotizer Boreal+', 'Hippotizer Amba+', 'Hippotizer Karst+']),
    ...m('Pixera', 'Media server', ['one', 'two', 'four']),
    ...m('Dataton', 'Media server', ['Watchout']),
    ...m('Resolume', 'Media server', ['Avenue', 'Arena']),
    ...m('Ross', 'Vision switcher', ['Carbonite Black', 'Carbonite Ultra', 'Graphite']),
    ...m('Barco', 'Vision switcher', ['E2', 'S3-4K', 'EventMaster', 'ImagePRO-II']),
  ]);

  add('speakers', [
    ...m('Coda Audio', 'Line array', ['AiRAY', 'ViRAY', 'N-RAY']),
    ...m('Coda Audio', 'Sub', ['SCP-F', 'SCV-F', 'SC2-F']),
    ...m('Coda Audio', 'Amplifier', ['Linus 10C', 'Linus 12C', 'Linus 14D']),
    ...m('Outline', 'Line array', ['GTO', 'Mantas']),
    ...m('Clair Brothers', 'Line array', ['i212']),
    ...m('Clair Brothers', 'Sub', ['i218']),
    ...m('Clair Brothers', 'Wedge', ['CO-12']),
    ...m('Danley', 'Point source', ['J3-64', 'SH46']),
    ...m('Danley', 'Sub', ['BC-415', 'TH-118']),
    ...m('PK Sound', 'Line array', ['Trinity', 'T10']),
    ...m('EAW', 'Line array', ['Anya', 'KF740']),
    ...m('DAS Audio', 'Line array', ['Aero 20A', 'Aero 40A']),
    ...m('DAS Audio', 'Powered PA speaker', ['Event 208A', 'Event 215A']),
    ...m('Dynacord', 'Amplifier', ['TGX 10', 'TGX 20', 'TGX 30']),
    ...m('FBT', 'Powered PA speaker', ['X-Lite 12A', 'X-Lite 15A']),
    ...m('KV2 Audio', 'Powered PA speaker', ['VHD1.0', 'VHD2.0', 'VHD5.0']),
    ...m('d&b audiotechnik', 'Sub', ['KS28', 'SL-SUB', 'B22']),
    ...m('L-Acoustics', 'Line array', ['Kara II', 'K2', 'K3']),
    ...m('L-Acoustics', 'Sub', ['KS28', 'SB28']),
    ...m('L-Acoustics', 'Point source', ['A15 Focus', 'A15 Wide', 'X15 HiQ', 'X12']),
    ...m('Meyer Sound', 'Line array', ['LEOPARD', 'LYON', 'PANTHER']),
    ...m('Meyer Sound', 'Sub', ['USW-210P', '1100-LFC', '900-LFC']),
  ]);

  add('percussion', [
    ...m('LP', 'Hand drums', ['Aspire Accents Conga', 'City Conga', 'Quinto', 'Tumba', 'Mini Timbale', 'Djembe']),
    ...m('LP', 'Shakers & small perc', ['Ridge Rider Cowbell', 'Agogo Bell', 'Mambo Bell', 'Claves', 'Maracas', 'Guiro', 'Triangle', 'Wood Block', 'Egg Shaker', 'Mounted Tambourine', 'Ganza', 'Jingle Stick']),
    ...m('Meinl', 'Hand drums', ['Headliner Rope Tuned Conga', 'Tongue Drum', 'Handpan']),
    ...m('Meinl', 'Cajon', ['Snare Cajon', 'Bass Cajon']),
    ...m('Meinl', 'Shakers & small perc', ['Wood Block', 'Wind Chimes']),
    ...m('Toca', 'Hand drums', ['Synergy Bongo', 'Synergy Djembe', 'Contemporary Conga', 'Mahogany Bongo']),
    ...m('Toca', 'Cajon', ['Player\'s Series Cajon']),
    ...m('Remo', 'Hand drums', ['Djembe', 'Frame Drum', 'Tubano', 'Buffalo Drum', 'Ocean Drum']),
    ...m('Pearl', 'Hand drums', ['Primero Bongo', 'Elite Bongo', 'Doumbek']),
    ...m('Pearl', 'Cajon', ['Primero Cajon']),
    ...m('Adams', 'Mallet', ['Artist Marimba', 'Concert Xylophone', 'Orchestral Bells', 'Tubular Bells']),
    ...m('Adams', 'Hand drums', ['Philharmonic Timpani', 'Concert Timpani']),
    ...m('Majestic', 'Hand drums', ['Concert Timpani']),
    ...m('Yamaha', 'Mallet', ['YX-500R Xylophone']),
    ...m('Roland', 'Electronic percussion', ['BT-1 Bar Trigger', 'PD-8 V-Pad']),
    ...m('Alesis', 'Electronic percussion', ['Strike Pad']),
    ...m('Nord', 'Electronic percussion', ['Drum 2']),
  ]);

  add('support', [
    ...m('Generic', 'Stand', ['Keyboard stand (X-frame)', 'Keyboard stand (double-braced)', 'Keyboard stand (2-tier)', 'Mic stand round base', 'Mic stand tripod boom', 'Mic stand tall boom', 'Short boom stand', 'Drum mic stand', 'Guitar stand (single)', 'Guitar stand (tripod)', 'Guitar stand (A-frame)', 'Music stand (orchestral)', 'Music stand (folding)', 'Speaker stand', 'Wedge stand', 'Laptop stand', 'Tablet stand', 'Cajon stand', 'Hi-hat stand', 'Cymbal boom stand', 'Snare stand', 'Bass drum riser']),
    ...m('Generic', 'Risers & carpets', ['Drum riser 2.4 x 2.4 m', 'Drum riser 2.4 x 1.2 m', 'Stage deck 2 x 1 m', 'Stage deck 1 x 1 m', 'Drum mat / rug', 'Stage carpet roll', 'Stage ramp', 'Stage skirt']),
    ...m('Generic', 'Power', ['Power board 6-way', 'Power board 4-way', 'Power distro 20A', 'Power distro 32A', 'Power distro 63A', 'Power distro 3-phase', 'Power lead 10A 5 m', 'Power lead 10A 10 m', 'Extension reel 25 m', 'Double adaptor', 'Power cable cover']),
    ...m('Generic', 'Cables', ['TS instrument lead 3 m', 'TS instrument lead 6 m', 'Speakon cable 10 m', 'Speakon cable 20 m', 'Cat6 cable 30 m', 'Cat6 cable 50 m', 'Cat6a cable 100 m', 'Multicore 16-way 30 m', 'Multicore 24-way 50 m', 'DMX cable 5-pin 10 m', 'DMX cable 3-pin 10 m', 'XLR cable 3 m', 'XLR cable 30 m', 'MIDI cable 5-pin 2 m', 'USB cable 3 m', 'HDMI cable 10 m', 'SDI cable 10 m', 'Headphone extension 3 m', 'Insert cable TRS-XLR', 'Cable ramp / protector']),
    ...m('Generic', 'Cases & storage', ['Rack case 4U', 'Rack case 6U', 'Rack case 12U', 'Rack case 16U', 'Rack case 24U', 'Keyboard case', 'Guitar case', 'Mic case', 'Cymbal bag', 'Hardware bag', 'Cable trunk', 'Flight case with castors']),
    ...m('Generic', 'Misc', ['Rack shelf 1U', 'Rack blanking plate', 'Rack drawer 2U', 'Velcro cable tie', 'Cable tie bag', 'Duct tape', 'Marker pen (Sharpie)', 'Clamp (C-clamp)', 'Safety bond / steel', 'Rigging shackle', 'Pop filter', 'Foam windshield', 'Mic clip', 'Drum key', 'Drum throne', 'Foot stool', 'Fan (stage)', 'Towel', 'Sweatband', 'Setlist holder']),
    ...m('Generic', 'Tuners', ['Clip-on tuner', 'Pedal tuner', 'Rack tuner']),
  ]);

  add('instruments', [
    ...m('Generic', 'Strings', ['Violin 4/4', 'Viola', 'Cello 4/4', 'Double bass 3/4', 'Double bass 4/4', 'Harp (pedal)', 'Harp (lever)']),
    ...m('Generic', 'Brass', ['Trumpet', 'Cornet', 'Trombone', 'Bass trombone', 'French horn', 'Euphonium', 'Tuba', 'Flugelhorn', 'Piccolo trumpet']),
    ...m('Generic', 'Woodwind', ['Flute', 'Piccolo', 'Clarinet', 'Bass clarinet', 'Oboe', 'Bassoon', 'Soprano saxophone', 'Alto saxophone', 'Tenor saxophone', 'Baritone saxophone', 'Recorder']),
    ...m('Generic', 'Folk / traditional', ['Banjo (5-string)', 'Banjo (tenor)', 'Mandolin', 'Bouzouki', 'Ukulele', 'Dobro (resonator)', 'Accordion (piano)', 'Accordion (button)', 'Concertina', 'Harmonica', 'Tin whistle', 'Uilleann pipes', 'Bagpipes', 'Didgeridoo', 'Bodhran', 'Autoharp', 'Dulcimer', 'Lap steel']),
    ...m('Generic', 'Acoustic guitar', ['Acoustic guitar (steel string)', 'Acoustic guitar (nylon)', '12-string acoustic', 'Acoustic bass guitar', 'Resonator guitar']),
    ...m('Generic', 'Acoustic piano', ['Upright piano', 'Baby grand piano', 'Concert grand piano', 'Celesta']),
    ...m('Yamaha', 'Brass', ['YTR-4335GII Trumpet', 'YSL-448G Trombone', 'YEP-321 Euphonium']),
    ...m('Yamaha', 'Woodwind', ['YFL-312 Flute', 'YCL-450 Clarinet', 'YAS-875EX Alto Saxophone', 'YTS-875EX Tenor Saxophone', 'YBS-52 Baritone Saxophone']),
    ...m('Yamaha', 'Acoustic guitar', ['FG820', 'APX1200', 'CPX600', 'NTX700']),
    ...m('Maton', 'Acoustic guitar', ['EBG808TE', 'EM225C', 'S70', 'SRS808C', 'TE Personal']),
    ...m('Cole Clark', 'Acoustic guitar', ['Angel 1', 'Fat Lady 1', 'Little Lady 1', 'Angel 3']),
    ...m('Fender', 'Acoustic guitar', ['CD-60S', 'CC-60SCE', 'Paramount PM-1']),
    ...m('Ibanez', 'Acoustic guitar', ['AEG50', 'PC15']),
    ...m('Epiphone', 'Acoustic guitar', ['DR-100', 'J-45', 'Hummingbird']),
    ...m('Larrivee', 'Acoustic guitar', ['OM-03']),
    ...m('Godin', 'Acoustic guitar', ['A6 Ultra']),
    ...m('Kala', 'Folk / traditional', ['KA-T Tenor Ukulele', 'KA-B Baritone Ukulele', 'Solid Mahogany Concert Ukulele']),
    ...m('Eastman', 'Strings', ['VL80 Violin', 'VL100 Violin', 'VA80 Viola', 'VC80 Cello']),
    ...m('Hohner', 'Folk / traditional', ['Chromonica 270', 'Big River Harp']),
  ]);

  add('consoles', [
    ...m('Avid', 'Digital console', ['VENUE S6L E6L-112', 'VENUE S6L E6L-144', 'VENUE S6L E6L-192'], { family: 'Avid VENUE S6L', io: '' }),
    ...m('Avid', 'Rack / stagebox mixer', ['VENUE Mix Rack'], { family: 'Avid VENUE', io: '' }),
    ...m('Lawo', 'Broadcast console', ['mc²36 MkII', 'mc²56 MkIII', 'mc²96'], { family: 'Lawo mc²', io: '' }),
    ...m('Lawo', 'Engine / surface', ['A__UHD Core'], { family: 'Lawo', io: '' }),
    ...m('Cadac', 'Digital console', ['CDC four', 'CDC six', 'CDC eight'], { family: 'Cadac CDC', io: '' }),
    ...m('Cadac', 'Analogue console', ['J-Type'], { family: 'Cadac', io: '' }),
    ...m('Waves', 'Digital console', ['eMotion LV1 Classic'], { family: 'Waves eMotion LV1', io: '' }),
    ...m('Waves', 'Engine / surface', ['SuperRack SoundGrid'], { family: 'Waves', io: '' }),
  ]);

  add('stageboxes', [
    ...m('Avid', 'Stagebox', ['Stage 64', 'Stage 16'], { family: 'Avid VENUE S6L', io: '' }),
    ...m('PreSonus', 'Stagebox', ['NSB 8.8', 'NSB 16.8', 'NSB 32.16'], { family: 'PreSonus', io: '' }),
    ...m('Behringer', 'Stagebox', ['S16', 'S32', 'SD16', 'SD8'], { family: 'Behringer', io: '' }),
    ...m('Roland', 'Stagebox', ['S-0816', 'S-1608', 'S-2416'], { family: 'Roland', io: '' }),
  ]);

  add('dis', [
    ...m('BSS', 'Active DI', ['AR-133', 'AR-116'], { phantom: false, use: 'Keys / bass' }),
    ...m('Klark Teknik', 'Active DI', ['DN100', 'DN200'], { phantom: false, use: 'Keys / bass' }),
    ...m('Countryman', 'Active DI', ['Type 85', 'Type 10'], { phantom: false, use: 'Acoustic / bass' }),
    ...m('Avalon', 'Active DI', ['U5', 'U7'], { phantom: false, use: 'Bass / keys' }),
    ...m('Little Labs', 'Re-amp / ISO', ['Redeye 3D'], { phantom: false, use: 'Re-amp / guitar' }),
    ...m('Rupert Neve Designs', 'Passive DI', ['RNDI', 'RNDI-M'], { phantom: false, use: 'Keys / bass' }),
    ...m('Rupert Neve Designs', 'Stereo DI', ['RNDI-S'], { phantom: false, use: 'Keys' }),
  ]);

  add('wirelessMics', [
    ...m('Behringer', 'System (combo set)', ['ULM300MIC', 'ULM302MIC', 'ULM300LAV'], { band: '' }),
    ...m('Takstar', 'System (combo set)', ['WPM-200', 'WPM-300'], { band: '' }),
    ...m('AKG', 'System (combo set)', ['DMS100 Vocal Set', 'DMS300 Vocal Set', 'WMS40 Pro Vocal Set', 'WMS420 Vocal Set', 'WMS470 Vocal Set D5'], { band: '' }),
    ...m('Lectrosonics', 'Bodypack transmitter', ['SSM', 'SMV', 'SMQV'], { band: '' }),
    ...m('Lectrosonics', 'Receiver', ['DSQD'], { band: '' }),
  ]);

  add('iems', [
    ...m('Allen&Heath', 'Wired IEM amp / personal mixer', ['ME-1', 'ME-500', 'ME-U']),
    ...m('KLANG', 'Wired IEM amp / personal mixer', [':kontroller', ':vier', ':fabrik']),
    ...m('AKG', 'System (combo set)', ['IVM4500']),
    ...m('Behringer', 'Wired IEM amp / personal mixer', ['P16-M', 'P2']),
  ]);
})();
