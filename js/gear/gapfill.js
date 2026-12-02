'use strict';
// Gap-fill rows for thin lists. Loaded last; skips any brand+model already present. Same row shapes as the source lists.
(function () {
  const G = App.GEAR;
  const add = (list, rows) => {
    const L = (G[list] ||= []);
    const seen = new Set(L.map(r => (r.brand + ' ' + r.model).toLowerCase()));
    for (const r of rows) {
      const k = (r.brand + ' ' + r.model).toLowerCase();
      if (!seen.has(k)) { seen.add(k); L.push(r); }
    }
  };
  // mics / dis: items [model, code, use]
  const CODE = {
    D: ['Dynamic', false], L: ['Condenser (large diaphragm)', true], S: ['Condenser (small diaphragm)', true],
    R: ['Ribbon', false], Rp: ['Ribbon (active)', true], V: ['Lavalier', false], H: ['Headset', false],
    C: ['Clip-on instrument', true], B: ['Boundary', true], G: ['Shotgun', true], K: ['Drum mic kit', false],
    U: ['USB microphone', false], P: ['Passive DI', false], A: ['Active DI', true], X: ['Active DI', false],
  };
  const mics = (brand, items) => add('mics', items.map(([model, c, use]) => ({ brand, model, kind: CODE[c][0], phantom: CODE[c][1], use })));
  const dis = (brand, items) => add('dis', items.map(([model, c, use]) => ({ brand, model, kind: CODE[c][0], phantom: CODE[c][1], use })));
  // wireless / iems / rf: items [model, kind, notes, band?]
  const wl = (list, brand, items) => add(list, items.map(([model, kind, notes, band]) => ({ brand, model, kind, band: band || '', notes: notes || '' })));
  // consoles / stageboxes: items [model, io, notes]
  const con = (list, brand, kind, family, items) => add(list, items.map(([model, io, notes]) => ({ brand, model, kind, family, io: io || '', notes: notes || '' })));
  // everything else: items [model, notes]
  const gen = (list, brand, kind, items) => add(list, items.map(([model, notes]) => ({ brand, model, kind, notes: notes || '' })));

  // ===================== MICS =====================
  mics('Shure', [
    ['SM48', 'D', 'Vocal'], ['SM63', 'D', 'Interview / omni handheld'], ['SM85', 'S', 'Handheld vocal (condenser)'],
    ['SM98A', 'C', 'Toms / percussion'], ['Beta 53', 'H', 'Headworn omni'], ['Beta 54', 'H', 'Headworn supercardioid'],
    ['Beta 98D/S', 'C', 'Toms / snare'], ['Beta 98AD/C', 'C', 'Toms / snare'], ['SM35', 'H', 'Headworn vocal'],
    ['SM11-CN', 'V', 'Lavalier'], ['WL93', 'V', 'Lavalier (miniature)'], ['KSM42', 'L', 'Vocal (studio)'],
    ['KSM313', 'R', 'Guitar amp / brass'], ['KSM353', 'R', 'Vocal / brass / strings'],
    ['TwinPlex TL45', 'V', 'Lavalier'], ['TwinPlex TL46', 'V', 'Lavalier'], ['TwinPlex TL47', 'V', 'Lavalier'],
    ['TwinPlex TL48', 'V', 'Lavalier'], ['TwinPlex TH53', 'H', 'Headset'],
    ['MV7+', 'U', 'Podcast / streaming (XLR+USB)'], ['MV6', 'U', 'Gaming / streaming USB'], ['MV88+', 'U', 'Mobile stereo recording'],
    ['MV51', 'U', 'Large-diaphragm USB'], ['MV5', 'U', 'Compact USB'],
    ['DMK57-52', 'K', 'Drum mic kit (SM57 x3 + Beta 52A)'], ['PG58', 'D', 'Vocal (budget)'], ['PG57', 'D', 'Instrument (budget)'],
    ['PG81', 'S', 'Acoustic / overheads (budget)'], ['PG27', 'L', 'Studio / overheads (budget)'],
    ['PGA27', 'L', 'Studio / overheads'], ['PGA181', 'S', 'Side-address instrument'], ['PGA48', 'D', 'Vocal'],
    ['PGA98H', 'C', 'Brass / woodwind'], ['PGADRUMKIT4', 'K', 'Drum mic kit (4-piece)'],
  ]);
  mics('Sennheiser', [
    ['e608', 'D', 'Snare / toms / guitar amp'], ['e815', 'D', 'Vocal'], ['e825', 'D', 'Vocal'], ['e840', 'D', 'Vocal'],
    ['e855', 'S', 'Vocal (condenser)'], ['e914', 'S', 'Overheads / acoustic'], ['e908D', 'C', 'Toms / snare clip-on'],
    ['e602-II', 'D', 'Kick / bass'], ['MD 46', 'D', 'Interview / broadcast'], ['MD 441-U', 'D', 'Vocal / instrument'],
    ['MD 431-II', 'D', 'Vocal'], ['MKE 1', 'V', 'Lavalier'], ['MKE 40', 'G', 'On-camera'], ['MKE 400', 'G', 'On-camera shotgun'],
    ['MKE 440', 'G', 'On-camera stereo'], ['MKE 600', 'G', 'Shotgun'], ['MKH 20', 'S', 'Studio omni'], ['MKH 30', 'S', 'Studio figure-8'],
    ['MKH 40', 'S', 'Studio cardioid'], ['MKH 50', 'S', 'Studio supercardioid'], ['MKH 60', 'G', 'Shotgun'], ['MKH 70', 'G', 'Long shotgun'],
    ['MKH 8020', 'S', 'Omni'], ['MKH 8040', 'S', 'Cardioid'], ['MKH 8050', 'S', 'Supercardioid'], ['MKH 8060', 'G', 'Short shotgun'],
    ['MKH 8070', 'G', 'Long shotgun'], ['ME 2-II', 'V', 'Lavalier'], ['ME 4-N', 'V', 'Lavalier (cardioid)'], ['ME 64', 'S', 'Capsule for K6 (cardioid)'],
    ['ME 66', 'G', 'Capsule for K6 (shotgun)'], ['ME 67', 'G', 'Capsule for K6 (shotgun)'], ['HSP 2', 'H', 'Headset (omni)'],
    ['HSP 4', 'H', 'Headset (cardioid)'], ['HSP Essential Omni', 'H', 'Headset (omni)'],
  ]);
  mics('AKG', [
    ['C314', 'L', 'Studio / overheads (multi-pattern)'], ['C12 VR', 'L', 'Studio vocal (tube)'], ['C535 EB', 'L', 'Vocal (handheld condenser)'],
    ['C5', 'L', 'Vocal (handheld condenser)'], ['C7', 'L', 'Vocal (handheld condenser)'], ['C2000 B', 'S', 'Overheads / acoustic'],
    ['C391 B', 'S', 'Overheads / acoustic'], ['C417 PP', 'V', 'Lavalier'], ['C520', 'H', 'Headset'], ['D12 VR', 'D', 'Kick / bass'],
    ['P2', 'D', 'Vocal (budget)'], ['P3 S', 'D', 'Vocal (budget)'], ['P4', 'D', 'Instrument / drums'], ['P5', 'D', 'Vocal'], ['P5 S', 'D', 'Vocal (switched)'],
    ['P5 i', 'D', 'Vocal'], ['P7', 'D', 'Kick / bass'], ['P17', 'D', 'Instrument'], ['Perception 120 USB', 'U', 'USB recording'],
    ['Perception Live Drum Set Session I', 'K', 'Drum mic kit'], ['Perception Live Drum Set Concert I', 'K', 'Drum mic kit'],
    ['Perception 120', 'L', 'Budget studio condenser'], ['Perception 170', 'S', 'Budget small-diaphragm'], ['Perception 220', 'L', 'Budget studio condenser'],
    ['Perception 420', 'L', 'Multi-pattern studio condenser'],
  ]);
  mics('Audio-Technica', [
    ['AT2020USB+', 'U', 'USB recording'], ['AT2020USB-X', 'U', 'USB recording'], ['AT2005USB', 'U', 'USB / XLR dynamic'], ['AT2020', 'L', 'Studio'],
    ['AT2050', 'L', 'Multi-pattern studio'], ['AT2040', 'D', 'Podcast dynamic'], ['AT2022', 'S', 'Stereo X/Y'], ['AT4021', 'S', 'Small-diaphragm'],
    ['AT4022', 'S', 'Small-diaphragm omni'], ['AT4041', 'S', 'Small-diaphragm cardioid'], ['AT4047/SV', 'L', 'Studio'], ['AT4049B', 'L', 'Studio'],
    ['AT4051b', 'S', 'Small-diaphragm cardioid'], ['AT4053b', 'S', 'Small-diaphragm hypercardioid'], ['AT5040', 'L', 'Studio vocal'], ['AT5047', 'L', 'Studio vocal'],
    ['AT8004', 'D', 'Handheld omni'], ['AT875R', 'G', 'Line + gradient'], ['AT897', 'G', 'Shotgun'], ['AT8035', 'G', 'Shotgun'],
    ['PRO 25ax', 'D', 'Kick / toms'], ['PRO 49Q', 'S', 'Handheld condenser'], ['PRO 44', 'B', 'Boundary'], ['PRO 42', 'B', 'Boundary'],
    ['PRO 8HEx', 'H', 'Headworn hypercardioid'], ['ATM350', 'C', 'Clip-on instrument'], ['ATM450', 'S', 'Drums / instrument'], ['ATM510', 'D', 'Vocal'],
    ['ATM610a', 'D', 'Vocal'], ['ATM650', 'D', 'Instrument'], ['ATM73a', 'H', 'Headworn'], ['ATM75', 'H', 'Headworn cardioid'], ['ATM35', 'C', 'Clip-on cardioid'],
    ['BP40', 'D', 'Broadcast'], ['BP4025', 'S', 'Stereo field'], ['BP4029', 'S', 'Stereo field'], ['BP892', 'H', 'Headworn'],
    ['MB1k', 'D', 'Vocal / instrument'], ['MB2k', 'D', 'Vocal'], ['MB3k', 'D', 'Vocal'], ['MB4k', 'D', 'Vocal'], ['MB5k', 'D', 'Vocal'], ['MB7k', 'D', 'Vocal'],
    ['AE2300', 'D', 'Instrument'], ['AE3300', 'S', 'Instrument / overheads'], ['AE5400', 'S', 'Vocal'],
  ]);
  mics('Audix', [
    ['D1', 'D', 'Snare / toms'], ['D3', 'D', 'Vocal / instrument'], ['F5', 'D', 'Vocal'], ['F10', 'D', 'Vocal'], ['F14', 'D', 'Vocal'], ['F15', 'D', 'Vocal'],
    ['DP4', 'K', 'Drum mic kit (4-piece)'], ['DP Elite 5', 'K', 'Drum mic kit (5-piece)'], ['DP Elite 8', 'K', 'Drum mic kit (8-piece)'], ['DP-Quad', 'K', 'Drum mic kit (4-piece)'],
    ['FP5', 'K', 'Fusion drum mic kit (5-piece)'], ['FP7', 'K', 'Fusion drum mic kit (7-piece)'], ['CX111', 'S', 'Overheads / acoustic'], ['CX112', 'S', 'Instrument'],
    ['CX212', 'L', 'Studio / overheads'], ['SCX1', 'L', 'Studio'], ['SCX1-HC', 'L', 'Studio'], ['ADX10', 'V', 'Lavalier'], ['ADX10FLP', 'V', 'Lavalier (flex)'],
    ['MicroD', 'C', 'Drum / instrument clip-on'], ['MicroHP', 'C', 'Instrument clip-on'], ['MicroU', 'C', 'Instrument clip-on'], ['VX5', 'S', 'Vocal'],
    ['TM1 Plus', 'S', 'Measurement'],
  ]);
  mics('Beyerdynamic', [
    ['TG V30', 'D', 'Vocal'], ['TG V35', 'D', 'Vocal'], ['TG V50', 'D', 'Vocal'], ['TG V50d', 'D', 'Vocal'], ['TG V70', 'D', 'Vocal'],
    ['TG I51', 'D', 'Instrument'], ['TG D70', 'D', 'Kick / bass'], ['TG D71', 'D', 'Toms / snare'], ['M 99', 'D', 'Vocal'], ['M 130', 'R', 'Studio ribbon'],
    ['M 70 PRO X', 'D', 'Kick'], ['M 69 TG', 'D', 'Vocal'], ['Opus 51', 'D', 'Vocal'], ['Opus 53', 'D', 'Vocal'], ['Opus 54', 'C', 'Instrument clip-on'],
    ['Opus 55', 'C', 'Instrument clip-on'], ['Opus 67', 'D', 'Vocal'], ['Opus 69', 'D', 'Vocal'], ['Opus 81', 'S', 'Vocal'], ['Opus 85', 'S', 'Vocal'], ['Opus 87', 'S', 'Vocal'],
    ['Opus 88', 'S', 'Vocal'], ['MCE 72 CC', 'S', 'Stage condenser'], ['MCE 85 BA', 'S', 'Stage condenser'], ['MC 930', 'S', 'Studio'], ['MC 950', 'S', 'Studio'],
    ['MC 840', 'L', 'Studio'], ['DT 297 PV MK II', 'H', 'Commentary headset'], ['DT 290 MK II', 'H', 'Broadcast headset'],
  ]);
  mics('Electro-Voice', [
    ['ND86', 'D', 'Vocal'], ['ND96', 'D', 'Vocal'], ['ND66', 'S', 'Instrument / overheads'], ['ND46', 'D', 'Instrument'], ['ND44', 'D', 'Instrument'],
    ['ND68', 'D', 'Kick / bass'], ['Cobalt 7', 'D', 'Vocal'], ['Cobalt 9', 'S', 'Vocal'], ['Cobalt 4', 'D', 'Instrument'], ['PL5', 'D', 'Snare / instrument'],
    ['PL35', 'D', 'Vocal'], ['PL37', 'D', 'Vocal'], ['PL44', 'D', 'Kick / bass'], ['PL80a', 'D', 'Vocal'], ['PL84', 'D', 'Vocal'], ['PL91A', 'D', 'Vocal'],
    ['RE320', 'D', 'Kick / bass / vocal'], ['RE200', 'S', 'Vocal / instrument'], ['RE27N/D', 'D', 'Kick / vocal'], ['RE50', 'D', 'Interview / handheld'], ['635A', 'D', 'Interview'],
  ]);
  mics('Neumann', [
    ['KM 183', 'S', 'Omni small-diaphragm'], ['KM 140', 'S', 'Small-diaphragm cardioid'], ['TLM 49', 'L', 'Studio vocal'], ['TLM 193', 'L', 'Studio vocal'],
    ['TLM 170 R', 'L', 'Studio multi-pattern'], ['U 89 i', 'L', 'Studio multi-pattern'], ['M 149 Tube', 'L', 'Studio tube'], ['KMS 104 plus', 'S', 'Handheld vocal'],
    ['BCM 104', 'L', 'Broadcast'],
  ]);
  mics('DPA', [
    ['2006C', 'S', 'd:dicate omni'], ['2012', 'S', 'd:dicate cardioid'], ['2015', 'S', 'd:dicate wide cardioid'], ['2017', 'G', 'd:dicate shotgun'],
    ['4006', 'S', 'Omni reference'], ['4015', 'S', 'Wide cardioid'], ['4017B', 'G', 'Shotgun'], ['4018VL', 'S', 'd:facto vocal'], ['4041-SP', 'L', 'Vocal / studio'],
    ['4021', 'S', 'Compact cardioid'], ['4022', 'S', 'Compact supercardioid'], ['4023', 'S', 'Compact cardioid'], ['4025', 'S', 'Compact supercardioid'],
    ['4098', 'S', 'Gooseneck cardioid'], ['4097', 'V', 'CORE miniature'], ['4060', 'V', 'd:screet omni lav'], ['4061', 'V', 'd:screet omni lav'], ['4062', 'V', 'd:screet omni lav'],
    ['4063', 'V', 'd:screet omni lav'], ['4071', 'V', 'd:screet lav'], ['4188', 'S', 'd:fine headset'], ['4288', 'S', 'd:fine headset'], ['4266', 'H', 'd:fine headset'],
    ['4466', 'H', 'd:fine headset'], ['6060', 'V', 'Subminiature lav'], ['6061', 'V', 'Subminiature lav'],
  ]);
  mics('Rode', [
    ['NT-USB', 'U', 'USB recording'], ['NT-USB+', 'U', 'USB recording'], ['NT-USB Mini', 'U', 'USB recording'], ['PodMic USB', 'U', 'Podcast'],
    ['NT1 5th Generation', 'L', 'Studio / USB+XLR'], ['NTG1', 'G', 'Shotgun'], ['NTG2', 'G', 'Shotgun'], ['NTG3', 'G', 'Shotgun'], ['NTG4', 'G', 'Shotgun'],
    ['NTG4+', 'G', 'Shotgun'], ['NTG5', 'G', 'Shotgun'], ['NTG8', 'G', 'Long shotgun'], ['K2', 'L', 'Tube studio'], ['NTR', 'Rp', 'Active ribbon'],
    ['Classic II', 'L', 'Tube studio'], ['Procaster', 'D', 'Broadcast'], ['Broadcaster', 'L', 'Broadcast condenser'], ['NT55', 'S', 'Matched pair'],
    ['NT4', 'S', 'Stereo'], ['NT6', 'S', 'Compact'], ['NT-SF1', 'S', 'Soundfield'], ['M1', 'D', 'Vocal'], ['M3', 'S', 'Instrument'], ['Lavalier GO', 'V', 'Lavalier'],
    ['SmartLav+', 'V', 'Lavalier (smartphone)'], ['PinMic', 'V', 'Lavalier'], ['HS2', 'H', 'Headset'], ['VideoMic NTG', 'G', 'On-camera'],
    ['VideoMic GO II', 'G', 'On-camera'], ['VideoMic Pro+', 'G', 'On-camera'], ['VideoMicro', 'G', 'On-camera compact'],
  ]);
  mics('sE Electronics', [
    ['V3', 'D', 'Snare / toms'], ['V7 X', 'D', 'Vocal'], ['V Pack Stage', 'K', 'Drum mic kit'], ['V Pack Arena', 'K', 'Drum mic kit'], ['V Kick', 'D', 'Kick'],
    ['sE2200', 'L', 'Studio'], ['sE4', 'S', 'Small-diaphragm'], ['sE8', 'S', 'Small-diaphragm'], ['sE7', 'S', 'Small-diaphragm'], ['RN17', 'S', 'Small-diaphragm (Rupert Neve)'],
    ['Gemini II', 'L', 'Dual-tube studio'], ['Voodoo VR1', 'R', 'Active ribbon'], ['Dynacaster DCM8', 'D', 'Broadcast'],
  ]);
  mics('Lewitt', [
    ['MTP 250 DS', 'D', 'Vocal'], ['MTP 250 DM', 'D', 'Vocal'], ['MTP 350 CM', 'S', 'Vocal condenser'], ['MTP 740 CM', 'S', 'Vocal condenser'], ['LCT 040 Match', 'S', 'Small-diaphragm'],
    ['LCT 140 Air', 'S', 'Small-diaphragm'], ['LCT 240 Pro', 'L', 'Studio'], ['LCT 440 Pure', 'L', 'Studio'], ['LCT 540 Subzero', 'L', 'Studio'], ['LCT 550', 'L', 'Studio'],
    ['LCT 640 TS', 'L', 'Dual-diaphragm studio'], ['LCT 940', 'L', 'Tube studio'], ['DTP 340 REX', 'D', 'Snare / toms'], ['DTP 640 REX', 'D', 'Kick / bass'],
    ['DTP 340 TT', 'D', 'Toms / snare'],
  ]);
  mics('Telefunken', [
    ['AK-47', 'L', 'Studio'], ['AK-47 MK II', 'L', 'Studio'], ['ELA M 251E', 'L', 'Studio tube'], ['ELA M 260', 'S', 'Studio tube'], ['TF11', 'L', 'Studio'], ['TF29 Copperhead', 'L', 'Studio tube'],
    ['TF47', 'L', 'Studio tube'], ['TF51', 'L', 'Studio tube'], ['R-F-T M16', 'D', 'Vocal'],
  ]);
  mics('Heil Sound', [['PR 20', 'D', 'Snare / toms / amp'], ['PR 37', 'D', 'Studio dynamic'], ['PR 31 BW', 'D', 'Vocal'], ['The Fin', 'D', 'Vocal'], ['PR 781', 'D', 'Broadcast']]);
  mics('Earthworks', [
    ['SR20', 'S', 'Handheld vocal'], ['SR20LS', 'S', 'Handheld vocal (long)'], ['SR30', 'S', 'Handheld vocal'], ['SR40V', 'S', 'Handheld vocal'], ['SR314', 'S', 'Handheld vocal'],
    ['SR117', 'S', 'Handheld omni'], ['SR71', 'S', 'Handheld vocal'], ['QTC1', 'S', 'Measurement / instrument'], ['QTC30', 'S', 'Measurement / instrument'], ['QTC40', 'S', 'Overheads / instrument'],
    ['QTC50', 'S', 'Overheads / instrument'], ['M23', 'S', 'Measurement'], ['M30', 'S', 'Measurement'], ['M50', 'S', 'Measurement'], ['PM40', 'B', 'Boundary'],
  ]);
  mics('Samson', [
    ['Q2U', 'U', 'USB / XLR dynamic'], ['Q1U', 'U', 'USB / XLR dynamic'], ['Q9U', 'U', 'USB / XLR dynamic'], ['Q7x', 'D', 'Vocal'], ['Q8x', 'D', 'Vocal'], ['Q6', 'D', 'Instrument'],
    ['Q71', 'D', 'Vocal'], ['R21', 'D', 'Vocal'], ['R21S', 'D', 'Vocal (switched)'], ['R31S', 'D', 'Vocal'], ['R11S', 'D', 'Vocal'], ['R10S', 'D', 'Vocal'],
    ['5Kit', 'K', 'Drum mic kit (5-piece)'], ['7Kit', 'K', 'Drum mic kit (7-piece)'], ['8Kit', 'K', 'Drum mic kit (8-piece)'], ['DK707', 'K', 'Drum mic kit (7-piece)'],
    ['C01', 'L', 'Studio'], ['C03', 'L', 'Multi-pattern studio'], ['CL8a', 'L', 'Studio'], ['CL7a', 'L', 'Studio'], ['Meteor', 'U', 'USB'], ['Go Mic', 'U', 'USB portable'],
  ]);
  mics('CAD', [
    ['E100S', 'L', 'Vocal condenser'], ['E200', 'S', 'Instrument condenser'], ['E300', 'D', 'Vocal'], ['E350', 'D', 'Vocal'], ['GXL1200', 'L', 'Studio'], ['GXL2200', 'L', 'Studio'],
    ['GXL3000', 'L', 'Studio'], ['M179', 'L', 'Multi-pattern studio'], ['Trion 8000', 'D', 'Vocal'], ['Trion 7000', 'D', 'Vocal'],
  ]);
  mics('Behringer', [
    ['B-1', 'L', 'Studio'], ['B-2 PRO', 'L', 'Multi-pattern studio'], ['C-1U', 'U', 'USB studio'], ['C-3', 'L', 'Multi-pattern studio'], ['C-4', 'S', 'Matched pair'],
    ['ECM8000', 'S', 'Measurement'], ['BA 19A', 'S', 'Small-diaphragm'], ['SB 78A', 'L', 'Studio'], ['XM2000S', 'D', 'Vocal'],
  ]);
  mics('Superlux', [['ECM999', 'S', 'Measurement'], ['ECM99B', 'S', 'Measurement'], ['E205', 'S', 'Small-diaphragm'], ['E205U', 'U', 'USB']]);
  mics('Sontronics', [
    ['Sigma', 'R', 'Ribbon'], ['Solo', 'D', 'Vocal'], ['Podcast Pro', 'D', 'Podcast'], ['Orpheus', 'L', 'Multi-pattern studio'], ['STC-1S', 'S', 'Small-diaphragm'],
    ['STC-2', 'S', 'Small-diaphragm'], ['STC-3X', 'L', 'Studio'], ['STC-20', 'L', 'Studio'], ['STC-80', 'L', 'Studio'], ['DM-1T', 'D', 'Toms'], ['DM-1S', 'D', 'Snare'],
  ]);
  mics('Schoeps', [
    ['MK 2S', 'S', 'Capsule (omni)'], ['MK 5', 'S', 'Capsule (cardioid)'], ['MK 8', 'S', 'Capsule (figure-8)'], ['MK 22', 'S', 'Capsule (wide cardioid)'],
    ['CCM 4', 'S', 'Compact cardioid'], ['CCM 8', 'S', 'Compact figure-8'], ['CCM 41', 'S', 'Compact supercardioid'], ['CMC 6 Ug', 'S', 'Amplifier body'],
    ['CMIT 5 U', 'G', 'Shotgun'],
  ]);
  mics('Josephson', [['C42', 'S', 'Small-diaphragm'], ['C617', 'L', 'Studio'], ['C700A', 'L', 'Multi-pattern studio'], ['C700S', 'L', 'Stereo studio'], ['C716', 'L', 'Studio'], ['e22S', 'S', 'Small-diaphragm'], ['e22', 'S', 'Small-diaphragm']]);
  mics('Avantone', [['CK-1', 'S', 'Small-diaphragm'], ['CK-6', 'S', 'Small-diaphragm'], ['CK-6+', 'S', 'Small-diaphragm'], ['CK-40', 'L', 'Studio'], ['CR-14', 'R', 'Ribbon'], ['BV-1', 'L', 'Tube studio']]);
  mics('Yamaha', [['SKRM100 Subkick', 'D', 'Kick (sub-kick speaker mic)']]);
  mics('Countryman', [['E6i', 'H', 'Earset'], ['H6', 'H', 'Headset'], ['B6', 'V', 'Lavalier'], ['EMW', 'H', 'Earset (omni)']]);
  mics('Mipro', [['MU-55HN', 'H', 'Headset'], ['MU-55HNS', 'H', 'Headset'], ['MU-53HN', 'H', 'Headset'], ['MU-53L', 'V', 'Lavalier'], ['MU-55L', 'V', 'Lavalier']]);

  // ===================== DIs =====================
  dis('Radial', [
    ['JDI Duplex', 'P', 'Stereo / dual-channel passive DI'], ['JDI Stereo', 'P', 'Stereo passive DI'], ['JDX Reactor', 'P', 'Guitar amp DI / load'],
    ['JDV Mk5', 'X', 'Active DI (Class A)'], ['JCR', 'P', 'Reamp box'], ['X-Amp', 'P', 'Reamper'],
  ]);
  dis('BSS', [['AR-116', 'A', 'Active DI']]);
  dis('Palmer', [['PDI 03', 'P', 'Passive DI'], ['PDI 09', 'P', 'Passive DI']]);
  dis('Rupert Neve Designs', [['RNDI-M', 'P', 'Mono DI (transformer)']]);
  dis('Little Labs', [['Redeye 3D Phase Bone', 'P', 'Passive DI / reamp'], ['PCP Instrument Distro', 'P', 'Instrument DI / distro']]);
  dis('Tech 21', [
    ['SansAmp Para Driver DI', 'X', 'Bass / guitar preamp DI'], ['SansAmp Programmable Bass Driver DI', 'X', 'Bass preamp DI'], ['SansAmp GT2', 'X', 'Guitar preamp DI'],
    ['SansAmp PSA 2.0', 'X', 'Rack preamp DI'], ['SansAmp Acoustic DI', 'X', 'Acoustic preamp DI'],
  ]);
  dis('Darkglass', [
    ['Microtubes B3K v2', 'X', 'Bass preamp pedal with DI'], ['Microtubes B7K Ultra v2', 'X', 'Bass preamp pedal with DI'], ['Microtubes X7', 'X', 'Bass preamp pedal with DI'],
    ['Microtubes Vintage Ultra v2', 'X', 'Bass preamp pedal with DI'],
  ]);
  dis('Boss', [['DI-1', 'P', 'Direct box']]);
  dis('Fishman', [['Aura Spectrum DI', 'X', 'Acoustic preamp / DI pedal'], ['Platinum Pro EQ/DI', 'X', 'Acoustic preamp / DI']]);
  dis('LR Baggs', [['Para Acoustic DI', 'X', 'Acoustic preamp / DI'], ['Venue DI', 'X', 'Acoustic preamp / DI'], ['Session DI', 'X', 'Acoustic preamp / DI']]);
  dis('A Designs', [['REDDI', 'X', 'Tube DI']]);

  // ===================== WIRELESS MICS =====================
  wl('wirelessMics', 'Sennheiser', [
    ['EW-DX EM 2', 'Receiver', 'Dual-ch, EW-DX'], ['EW-DX SK', 'Bodypack transmitter', 'EW-DX'], ['EW-DX SKM-S', 'Handheld transmitter', 'EW-DX, capsule-swappable'],
    ['EW-D EM', 'Receiver', 'Single-ch, EW-D'], ['EW-D SK', 'Bodypack transmitter', 'EW-D'], ['EW-D SKM-S', 'Handheld transmitter', 'EW-D'],
    ['EM 6000', 'Receiver', 'Digital 6000, dual-ch'], ['SK 6000', 'Bodypack transmitter', 'Digital 6000'], ['SKM 6000', 'Handheld transmitter', 'Digital 6000'],
    ['EM 9046', 'Receiver', 'Digital 9000, 4-ch'], ['SK 9000', 'Bodypack transmitter', 'Digital 9000'], ['SKM 9000', 'Handheld transmitter', 'Digital 9000'],
    ['EM 300-500 G4', 'Receiver', 'evolution wireless G4'], ['SK 500 G4', 'Bodypack transmitter', 'evolution wireless G4'], ['SKM 500 G4-935', 'Handheld transmitter', 'evolution wireless G4, e 935 capsule'],
    ['XSW-D Vocal Set', 'System (combo set)', 'Digital, plug-in receiver'],
  ]);
  wl('wirelessMics', 'Shure', [
    ['AD1', 'Bodypack transmitter', 'Axient Digital'], ['AD2/KSM9', 'Handheld transmitter', 'Axient Digital, KSM9 capsule'], ['AD610', 'Rack hardware', 'Axient Digital ShowLink hub'],
    ['ADX1M', 'Bodypack transmitter', 'Axient Digital micro'], ['SLXD1', 'Bodypack transmitter', 'SLX-D'], ['SLXD2/SM58', 'Handheld transmitter', 'SLX-D, SM58 capsule'],
    ['SLXD2/B58', 'Handheld transmitter', 'SLX-D, Beta 58 capsule'], ['ULXD2/KSM9', 'Handheld transmitter', 'ULX-D, KSM9 capsule'], ['QLXD2/KSM9', 'Handheld transmitter', 'QLX-D, KSM9 capsule'],
    ['GLXD4', 'Receiver', 'GLX-D digital'], ['GLXD4R', 'Receiver', 'GLX-D rack digital'], ['GLXD24+/SM58', 'System (combo set)', 'GLX-D+ handheld'],
    ['GLXD14+/WL93', 'System (combo set)', 'GLX-D+ lavalier'], ['BLX4', 'Receiver', 'BLX analog'], ['BLX24/SM58', 'System (combo set)', 'BLX handheld'],
    ['BLX288/PG58', 'System (combo set)', 'BLX dual handheld'], ['BLX14/CVL', 'System (combo set)', 'BLX lavalier'], ['PGXD4', 'Receiver', 'PGX Digital'],
    ['PGXD1', 'Bodypack transmitter', 'PGX Digital'], ['PGXD2/SM58', 'Handheld transmitter', 'PGX Digital, SM58 capsule'],
    ['UR4D', 'Receiver', 'UHF-R dual'], ['UR1', 'Bodypack transmitter', 'UHF-R'], ['UR2/SM58', 'Handheld transmitter', 'UHF-R, SM58 capsule'],
  ]);
  wl('wirelessMics', 'Audio-Technica', [
    ['ATW-1101', 'System (combo set)', 'System 10 bodypack'], ['ATW-1102', 'System (combo set)', 'System 10 handheld'], ['ATW-1301', 'System (combo set)', 'System 10 PRO rack bodypack'],
    ['ATW-1302', 'System (combo set)', 'System 10 PRO rack handheld'], ['ATW-R3210', 'Receiver', '3000 series'], ['ATW-T3201', 'Handheld transmitter', '3000 series'],
    ['ATW-R5200', 'Receiver', '5000 series'], ['ATW-T5201', 'Handheld transmitter', '5000 series'],
  ]);
  wl('wirelessMics', 'AKG', [
    ['WMS40 Mini', 'System (combo set)', 'Budget, vocal / instrument'], ['WMS40 Pro Flexx', 'System (combo set)', 'Budget'], ['WMS420', 'System (combo set)', 'DMS-less UHF'],
    ['WMS470', 'System (combo set)', 'UHF'], ['WMS 4500', 'System (combo set)', 'Legacy UHF'], ['HT 4500', 'Handheld transmitter', 'WMS 4500'], ['PT 4500', 'Bodypack transmitter', 'WMS 4500'],
  ]);
  wl('wirelessMics', 'Rode', [
    ['Wireless GO', 'System (combo set)', 'Compact 2.4 GHz'], ['Wireless GO II', 'System (combo set)', 'Compact 2.4 GHz, 2-ch'], ['Wireless PRO', 'System (combo set)', '32-bit float'],
    ['Wireless ME', 'System (combo set)', 'Compact'], ['RodeLink Performer Kit', 'System (combo set)', '2.4 GHz handheld'], ['RodeLink Filmmaker Kit', 'System (combo set)', '2.4 GHz lavalier'],
  ]);
  wl('wirelessMics', 'DJI', [['Mic', 'System (combo set)', 'Compact 2.4 GHz'], ['Mic 2', 'System (combo set)', 'Compact 2.4 GHz, 32-bit float'], ['Mic Mini', 'System (combo set)', 'Compact 2.4 GHz']]);
  wl('wirelessMics', 'Lectrosonics', [
    ['DSQD', 'Receiver', 'Digital Hybrid quad'], ['DBSM', 'Bodypack transmitter', 'Digital Hybrid'], ['SSM', 'Bodypack transmitter', 'Micro'], ['SMWB', 'Bodypack transmitter', 'Wideband'],
    ['SMV', 'Bodypack transmitter', 'Compact'], ['LT', 'Bodypack transmitter', 'Digital Hybrid'], ['LR', 'Receiver', 'Digital Hybrid'], ['HM', 'Handheld transmitter', 'Plug-on handheld'],
  ]);
  wl('wirelessMics', 'Line 6', [['XD-V30', 'System (combo set)', 'Digital handheld'], ['XD-V35', 'System (combo set)', 'Digital handheld'], ['XD-V55', 'System (combo set)', 'Digital handheld'], ['XD-V75', 'System (combo set)', 'Digital handheld']]);
  wl('wirelessMics', 'Samson', [['Concert 88', 'System (combo set)', 'UHF handheld'], ['Concert 99', 'System (combo set)', 'UHF handheld'], ['AirLine 77', 'System (combo set)', 'UHF'], ['AirLine Micro', 'System (combo set)', 'UHF clip-on'], ['XPD2', 'System (combo set)', 'USB digital']]);
  wl('wirelessMics', 'Wisycom', [['MCR42', 'Receiver', 'Dual-ch slot-in'], ['MCR54', 'Receiver', 'Quad-ch slot-in'], ['MTP40S', 'Bodypack transmitter', ''], ['MTH400', 'Handheld transmitter', '']]);
  wl('wirelessMics', 'Mipro', [['ACT-311II', 'Receiver', 'Single-ch'], ['ACT-312II', 'Receiver', 'Dual-ch'], ['ACT-32H', 'Handheld transmitter', ''], ['ACT-32T', 'Bodypack transmitter', '']]);
  wl('wirelessMics', 'Hollyland', [['Lark M1', 'System (combo set)', 'Compact 2.4 GHz'], ['Lark M2', 'System (combo set)', 'Compact 2.4 GHz']]);

  // ===================== IEMS =====================
  wl('iems', 'Shure', [['SE112', 'Earphones', 'Entry sound-isolating'], ['SE315', 'Earphones', 'Single balanced-armature'], ['SE846 Gen 2', 'Earphones', 'Quad driver'], ['KSE1500', 'Earphones', 'Electrostatic']]);
  wl('iems', 'Sennheiser', [
    ['IE 40 Pro', 'Earphones', 'Dynamic'], ['IE 200', 'Earphones', 'Dynamic'], ['IE 300', 'Earphones', 'Dynamic'], ['SR 300 IEM G4', 'Transmitter', 'evolution wireless G4'],
    ['EK 300 IEM G4', 'Bodypack receiver', 'evolution wireless G4'], ['Spectera WSR', 'Transmitter', 'Wideband base station'], ['Spectera WSTM', 'Bodypack receiver', 'Wideband bodypack'],
  ]);
  wl('iems', 'Audio-Technica', [['M2 IEM', 'System (combo set)', 'Wireless IEM'], ['ATH-E40', 'Earphones', 'Dual-driver'], ['ATH-E50', 'Earphones', 'Dynamic'], ['ATH-E70', 'Earphones', 'Triple-driver']]);
  wl('iems', 'Westone', [['UM Pro 10', 'Earphones', 'Single driver'], ['UM Pro 20', 'Earphones', 'Dual driver'], ['UM Pro 50', 'Earphones', 'Five driver']]);
  wl('iems', 'Ultimate Ears', [['UE Pro Reference Remastered', 'Earphones', 'Studio / stage universal']]);
  wl('iems', '64 Audio', [['A3t', 'Earphones', 'Tia, 3 driver'], ['U6t', 'Earphones', 'Tia, 6 driver'], ['U18t', 'Earphones', 'Tia, 18 driver']]);
  wl('iems', 'JH Audio', [['JH16 Pro', 'Earphones', 'Custom'], ['JH11 Pro', 'Earphones', 'Custom'], ['Layla', 'Earphones', 'Custom flagship'], ['Roxanne', 'Earphones', 'Custom flagship'], ['Angie', 'Earphones', 'Custom']]);
  wl('iems', 'Etymotic', [['ER4SR', 'Earphones', 'Studio reference'], ['ER2SE', 'Earphones', 'Single driver']]);
  wl('iems', 'Fender', [['FXA2 Pro', 'Earphones', 'Entry'], ['FXA6 Pro', 'Earphones', 'Dual driver'], ['FXA7 Pro', 'Earphones', 'Triple driver']]);
  wl('iems', 'Mackie', [['MP-120', 'Earphones', 'Single driver'], ['MP-220', 'Earphones', 'Dual driver'], ['MP-240', 'Earphones', 'Dual hybrid'], ['MP-360', 'Earphones', 'Triple driver']]);
  wl('iems', 'Behringer', [['P1', 'Wired IEM amp / personal mixer', 'Powerplay headphone amp'], ['P2', 'Wired IEM amp / personal mixer', 'Powerplay headphone amp'], ['P16-D', 'Wired IEM amp / personal mixer', 'Powerplay distribution hub']]);
  wl('iems', 'Allen&Heath', [['ME-U', 'Wired IEM amp / personal mixer', 'ME hub']]);
  wl('iems', 'Roland', [['M-48', 'Wired IEM amp / personal mixer', 'Personal mixer']]);
  wl('iems', 'PreSonus', [['EarMix 16M', 'Wired IEM amp / personal mixer', 'AVB personal mixer'], ['HP4', 'Wired IEM amp / personal mixer', '4-ch headphone amp']]);
  wl('iems', 'Hear Technologies', [['Hear Back PRO', 'Wired IEM amp / personal mixer', 'Personal mixer'], ['Hear Back Hub', 'Wired IEM amp / personal mixer', 'Mixer hub']]);
  wl('iems', 'Wisycom', [['MPR50-IEM', 'Bodypack receiver', 'Wireless IEM bodypack']]);
  wl('iems', 'Lectrosonics', [['M2T-X', 'Transmitter', 'IEM transmitter'], ['M2R-X', 'Bodypack receiver', 'IEM bodypack']]);
  wl('iems', 'Galaxy Audio', [['AS-950', 'System (combo set)', 'Wireless IEM']]);

  // ===================== RF =====================
  wl('rf', 'Shure', [
    ['UA860SWB', 'Antenna', 'Passive omni'], ['UA845UWB', 'Antenna distribution', 'Active distribution'], ['UA844+SWB', 'Antenna distribution', 'Active distribution'], ['PA805SWB', 'Antenna', 'Passive'],
    ['SBC200', 'Charger', 'Dual docking'], ['SBC203', 'Charger', 'Triple docking'], ['SBC220', 'Charger', 'Dual docking'], ['SBC800', 'Charger', '8-bay'],
    ['ShurePlus Channels', 'Spectrum / coordination tool', 'Coordination app'],
  ]);
  wl('rf', 'Sennheiser', [['A 5000-CP', 'Antenna', 'Passive circular polarised'], ['A 3700', 'Antenna', 'Passive'], ['GA 3030-AN', 'Antenna distribution', 'Antenna mounting'], ['BA 2015', 'Battery', 'Rechargeable'], ['WSM', 'Spectrum / coordination tool', 'Wireless Systems Manager']]);
  wl('rf', 'RF Venue', [['Combiner4', 'Combiner', 'IEM combiner'], ['Combiner8', 'Combiner', 'IEM combiner']]);
  wl('rf', 'TinySA', [['TinySA', 'Spectrum / coordination tool', 'Budget handheld analyser'], ['TinySA Ultra', 'Spectrum / coordination tool', 'Budget handheld analyser, to 6 GHz']]);
  wl('rf', 'Rohde & Schwarz', [['PR200', 'Spectrum / coordination tool', 'Portable receiver / analyser']]);
  wl('rf', 'Lectrosonics', [['Wireless Designer', 'Spectrum / coordination tool', 'Coordination software']]);

  // ===================== CONSOLES & STAGEBOXES =====================
  const DC = 'Digital console', AC = 'Analogue console';
  con('consoles', 'Yamaha', DC, 'Yamaha DM / 01V', [['DM3-D', 'Dante', 'Compact Dante mixer'], ['DM2000', '', ''], ['DM1000', '', ''], ['02R96', '', ''], ['01V96', '', '']]);
  con('consoles', 'Yamaha', AC, 'Yamaha MG', [['MGP12X'], ['MGP32X']]);
  con('consoles', 'Soundcraft', DC, 'Soundcraft Vi', [['Vi1'], ['Vi2000'], ['Vi5000']]);
  con('consoles', 'Soundcraft', DC, 'Soundcraft Si', [['Si Performer 1']]);
  con('consoles', 'Soundcraft', AC, 'Soundcraft', [['Signature 12MTK'], ['Signature 22MTK'], ['EPM6'], ['EPM8'], ['EPM12'], ['Notepad-5'], ['Notepad-8FX'], ['Notepad-12FX'], ['GB8']]);
  con('consoles', 'Behringer', AC, 'Behringer Xenyx', [['Xenyx 302USB'], ['Xenyx 502'], ['Xenyx Q802USB'], ['Xenyx Q1202USB'], ['Xenyx QX1202USB'], ['Xenyx QX1204USB'], ['Xenyx X1204USB'], ['Xenyx QX1832USB']]);
  con('consoles', 'Behringer', AC, 'Behringer Eurorack', [['Eurorack UB802'], ['Eurorack UB1202'], ['Eurorack UB1204FX'], ['Eurorack UB1222FX'], ['Eurorack UB2222FX-Pro']]);
  con('consoles', 'Behringer', DC, 'Behringer Flow', [['Flow 8']]);
  con('consoles', 'Mackie', AC, 'Mackie VLZ4', [['402VLZ4'], ['802VLZ4'], ['1202VLZ4'], ['1402VLZ4'], ['1604VLZ4']]);
  con('consoles', 'Mackie', AC, 'Mackie ProFX', [['ProFX6v3'], ['ProFX30v3']]);
  con('consoles', 'Mackie', AC, 'Mackie Mix', [['Mix8'], ['Mix12FX']]);
  con('consoles', 'Mackie', DC, 'Mackie DL', [['DL1608'], ['DL806']]);
  con('consoles', 'Allen & Heath', DC, 'Allen & Heath Avantis / dLive / CQ / Qu', [['Avantis Solo'], ['dLive S3000'], ['CQ-12T'], ['Qu-Pac']]);
  con('consoles', 'Allen & Heath', AC, 'Allen & Heath ZED / GL', [['ZED-R16'], ['ZEDi-10'], ['ZEDi-10FX'], ['ZEDi-8'], ['GL2400'], ['GL2800'], ['GL4000']]);
  con('consoles', 'Midas', AC, 'Midas', [['Heritage 3000'], ['Venice 160'], ['Venice 240']]);
  con('consoles', 'Midas', 'Rack / stagebox mixer', 'Midas MR', [['MR12']]);
  con('consoles', 'DiGiCo', DC, 'DiGiCo SD', [['SD12-96'], ['SD11i']]);
  con('consoles', 'Avid', DC, 'Avid VENUE S3L', [['S3L-X'], ['S3L']]);
  con('consoles', 'PreSonus', DC, 'PreSonus StudioLive AR', [['StudioLive AR8c'], ['StudioLive AR12c'], ['StudioLive AR16c']]);
  con('consoles', 'Roland', DC, 'Roland V-Mixer', [['M-300'], ['M-200i'], ['M-5000C']]);
  con('consoles', 'Lawo', DC, 'Lawo mc2', [['mc²66']]);
  con('consoles', 'SSL', DC, 'SSL Live', [['Live L450']]);
  con('consoles', 'SSL', AC, 'SSL', [['SiX'], ['BiG SiX'], ['Origin'], ['XL-Desk']]);
  con('consoles', 'Waves', 'Engine / surface', 'Waves LV1', [['eMotion LV1 Classic']]);
  con('consoles', 'RCF', DC, 'RCF', [['M 18'], ['F 16XR'], ['F 12XR'], ['F 10XR']]);
  con('consoles', 'Zoom', DC, 'Zoom LiveTrak', [['LiveTrak L-8'], ['LiveTrak L-12'], ['LiveTrak L-20'], ['LiveTrak L-20R']]);
  con('consoles', 'Tascam', DC, 'Tascam', [['Model 12'], ['Model 16'], ['Model 24'], ['Sonicview 16'], ['Sonicview 24']]);

  con('stageboxes', 'Avid', 'Stagebox', 'Avid', [['Stage 16'], ['Stage 48']]);
  con('stageboxes', 'Yamaha', 'Stagebox', 'Yamaha', [['Rio1608-D'], ['Rio3224-D']]);
  con('stageboxes', 'Midas', 'Stagebox', 'Midas', [['DL151']]);
  con('stageboxes', 'Roland', 'Stagebox', 'Roland', [['S-0808'], ['S-2416']]);
  con('stageboxes', 'Generic', 'Analogue multicore / splitter', 'Generic', [['Analogue multicore 12/4', '12×4'], ['Analogue multicore 8/4', '8×4'], ['Analogue multicore 48/16', '48×16']]);
  con('stageboxes', 'Klotz', 'Analogue multicore / splitter', 'Klotz', [['Multicore 48/8', '48×8']]);
  con('stageboxes', 'Whirlwind', 'Analogue multicore / splitter', 'Whirlwind', [['Multicore 16/4', '16×4']]);

  // ===================== BACKLINE =====================
  // drums
  gen('drums', 'Yamaha', 'Drum kit (shell pack)', [['Live Custom', 'Oak shell pack'], ['Tour Custom', 'Maple / birch shell pack'], ['Rydeen', 'Entry shell pack']]);
  gen('drums', 'Yamaha', 'Electronic kit', [['DTX10K-X', 'Flagship electronic kit'], ['DTX8K-X', 'Electronic kit'], ['DTX452K', 'Entry electronic kit']]);
  gen('drums', 'Gretsch', 'Drum kit (shell pack)', [['USA Custom', 'Maple shell pack']]);
  gen('drums', 'Sonor', 'Drum kit (shell pack)', [['AQ2', 'Maple shell pack']]);
  gen('drums', 'Tama', 'Drum kit (shell pack)', [['Starclassic Bubinga', 'Shell pack'], ['Club-Jam', 'Compact kit'], ['Silverstar', 'Shell pack']]);
  gen('drums', 'Tama', 'Snare', [['S.L.P. Dynamic Bronze 14x6.5', 'Bronze snare']]);
  gen('drums', 'Tama', 'Pedal', [['Speed Cobra', 'Single pedal']]);
  gen('drums', 'Pearl', 'Drum kit (shell pack)', [['Midtown', 'Compact kit'], ['Crystal Beat', 'Acrylic kit']]);
  gen('drums', 'Pearl', 'Pedal', [['P-3002D Eliminator Demon Drive', 'Single pedal']]);
  gen('drums', 'DW', 'Pedal', [['9002 Double Pedal', 'Double pedal']]);
  gen('drums', 'Ludwig', 'Drum kit (shell pack)', [['Evolution Maple', 'Shell pack']]);
  gen('drums', 'Ludwig', 'Pedal', [['Speed King', 'Single pedal']]);
  gen('drums', 'Roland', 'Electronic kit', [['TD-27KV2', 'Flagship V-Drums'], ['TD-17KVX2', 'V-Drums'], ['TD-716', 'V-Drums (2023)'], ['TD-516', 'V-Drums (2023)'], ['VAD706', 'Hybrid acoustic design kit'], ['VAD507', 'Hybrid acoustic design kit'], ['TD-02KV', 'Compact V-Drums'], ['TD-1DMK', 'Entry V-Drums']]);
  gen('drums', 'Roland', 'Trigger / pad', [['KT-10', 'Kick trigger pedal'], ['KD-10', 'Kick pad']]);
  gen('drums', 'Alesis', 'Electronic kit', [['Crimson II', 'Mesh kit'], ['Surge Mesh', 'Mesh kit'], ['Turbo Mesh', 'Compact mesh kit'], ['Strata Prime', 'Mesh kit'], ['Command Mesh', 'Mesh kit']]);
  gen('drums', 'Zildjian', 'Cymbals', [['A Zildjian 20" Medium Ride'], ['A Zildjian 14" New Beat Hi-Hat'], ['A Zildjian 18" Medium Thin Crash'], ['K Zildjian 14" Hi-Hat'], ['ZBT 14" Hi-Hat'], ['ZBT 20" Ride']]);
  gen('drums', 'Sabian', 'Cymbals', [['AA 20" Medium Ride'], ['AA 14" Medium Hi-Hat'], ['HH 20" Raw Bell Dry Ride'], ['XSR 18" Fast Crash']]);
  gen('drums', 'Paiste', 'Cymbals', [['Signature 14" Dry Hi-Hat'], ['Masters 20" Dark Ride'], ['2002 18" Crash'], ['Alpha 14" Medium Hi-Hat']]);
  gen('drums', 'Meinl', 'Cymbals', [['Byzance Extra Dry 20" Medium Ride'], ['Classics Custom Dark 14" Hi-Hat'], ['Generation X 18" Crash']]);
  // guitar
  gen('guitar', 'Fender', 'Combo', [['Tone Master Twin Reverb', '2x12 combo, modelled'], ['Tone Master Princeton Reverb', '1x12 combo, modelled'], ['Hot Rod DeVille 212', '2x12 combo, tube'], ['Mustang GT 100', '1x12 modelling combo'], ['Bassbreaker 15', '1x12 combo, tube']]);
  gen('guitar', 'Marshall', 'Amp head', [['DSL100H', '100W tube head'], ['Studio Classic SC20H', '20W tube head'], ['2555 Silver Jubilee', '100W tube head']]);
  gen('guitar', 'Marshall', 'Cabinet', [['1960AX', '4x12 angled']]);
  gen('guitar', 'Orange', 'Amp head', [['Tiny Terror', '15W tube head'], ['Micro Terror', 'Compact hybrid head']]);
  gen('guitar', 'Orange', 'Cabinet', [['PPC112', '1x12 cabinet']]);
  gen('guitar', 'Mesa/Boogie', 'Amp head', [['Dual Rectifier', '100W tube head'], ['Mark VII', 'Tube head']]);
  gen('guitar', 'ENGL', 'Amp head', [['Powerball II', '100W tube head'], ['Fireball 100', '100W tube head']]);
  gen('guitar', 'Soldano', 'Amp head', [['SLO-100', '100W tube head']]);
  gen('guitar', 'Hughes & Kettner', 'Amp head', [['TubeMeister 36', '36W tube head']]);
  gen('guitar', 'Blackstar', 'Combo', [['HT-5R', '1x12 combo, tube']]);
  gen('guitar', 'Line 6', 'Modeller / profiler', [['HX Effects', 'Multi-effects floor unit'], ['POD Go', 'Floor modeller']]);
  gen('guitar', 'Headrush', 'Modeller / profiler', [['Prime', 'Floor modeller'], ['Pedalboard', 'Floor modeller']]);
  gen('guitar', 'Zoom', 'Modeller / profiler', [['G3Xn', 'Multi-effects'], ['G6', 'Multi-effects']]);
  gen('guitar', 'Boss', 'Modeller / profiler', [['GT-1000', 'Floor modeller'], ['GT-1000CORE', 'Floor modeller'], ['GX-100', 'Floor modeller']]);
  gen('guitar', 'Boss', 'Pedal / switcher', [['BD-2', 'Blues Driver'], ['RV-6', 'Reverb'], ['DD-8', 'Digital delay'], ['NS-2', 'Noise suppressor']]);
  gen('guitar', 'Strymon', 'Pedal / switcher', [['Mobius', 'Modulation'], ['Volante', 'Delay'], ['Iridium', 'Amp / cab modeller']]);
  gen('guitar', 'Fractal Audio', 'Modeller / profiler', [['AX8', 'Floor modeller']]);
  gen('guitar', 'Neural DSP', 'Modeller / profiler', [['Nano Cortex', 'Compact profiler']]);
  gen('guitar', 'Dunlop', 'Pedal / switcher', [['Cry Baby GCB95', 'Wah']]);
  gen('guitar', 'Ernie Ball', 'Pedal / switcher', [['VP Jr Volume Pedal', 'Volume pedal']]);
  gen('guitar', 'TC Electronic', 'Pedal / switcher', [['Hall of Fame 2', 'Reverb'], ['Flashback 2', 'Delay'], ['Ditto Looper', 'Looper']]);
  gen('guitar', 'Gibson', 'Guitar', [['Les Paul Custom', 'Electric guitar'], ['Les Paul Studio', 'Electric guitar'], ['ES-345', 'Semi-hollow'], ['Explorer', 'Electric guitar'], ['Flying V', 'Electric guitar']]);
  gen('guitar', 'Epiphone', 'Guitar', [['Casino', 'Hollow-body'], ['SG Standard', 'Electric guitar']]);
  gen('guitar', 'PRS', 'Guitar', [['McCarty 594', 'Electric guitar']]);
  gen('guitar', 'ESP', 'Guitar', [['LTD EC-1000', 'Electric guitar']]);
  gen('guitar', 'Gretsch', 'Guitar', [['G6128T Duo Jet', 'Electric guitar']]);
  // keys
  gen('keys', 'Nord', 'Stage piano', [['Stage 4 Compact', '73-key stage piano'], ['Piano 5 73', '73-key piano']]);
  gen('keys', 'Nord', 'Organ', [['Electro 6 HP', '73-key HP organ / piano']]);
  gen('keys', 'Yamaha', 'Stage piano', [['YC88', '88-key stage keyboard'], ['YC73', '73-key stage keyboard'], ['YC61', '61-key stage keyboard']]);
  gen('keys', 'Yamaha', 'Workstation', [['Montage M8x', 'Flagship synth workstation'], ['Montage M7', 'Synth workstation'], ['Montage M6', 'Synth workstation']]);
  gen('keys', 'Roland', 'Stage piano', [['FP-60X', 'Portable stage piano'], ['FP-10', 'Compact digital piano'], ['RD-700NX', 'Stage piano']]);
  gen('keys', 'Roland', 'Synth', [['JUNO-X', 'Synth'], ['FA-08', 'Workstation'], ['FA-06', 'Workstation']]);
  gen('keys', 'Korg', 'Workstation', [['Pa5X', 'Arranger workstation'], ['Pa1000', 'Arranger workstation'], ['Grandstage 88', 'Stage piano']]);
  gen('keys', 'Korg', 'Synth', [['Wavestate', 'Wave sequencing synth'], ['modwave', 'Wavetable synth'], ['Monologue', 'Analog synth'], ['Prologue 16', 'Analog polysynth']]);
  gen('keys', 'Kurzweil', 'Stage piano', [['Forte', 'Stage piano'], ['Forte SE', 'Stage piano']]);
  gen('keys', 'Hammond', 'Organ', [['SKX Pro', 'Stage organ'], ['XK-1c', 'Drawbar organ']]);
  gen('keys', 'Casio', 'Stage piano', [['Privia PX-S7000', 'Slim digital piano'], ['CDP-S360', 'Compact digital piano'], ['CDP-S160', 'Compact digital piano']]);
  gen('keys', 'Moog', 'Synth', [['Subsequent 37', 'Analog synth'], ['Mavis', 'Semi-modular synth']]);
  gen('keys', 'Sequential', 'Synth', [['Prophet-5', 'Analog polysynth'], ['Pro 3', 'Analog mono synth']]);
  gen('keys', 'Oberheim', 'Synth', [['OB-X8', 'Analog polysynth']]);
  gen('keys', 'Novation', 'Synth', [['Summit', 'Polysynth'], ['Peak', 'Polysynth']]);
  gen('keys', 'Arturia', 'Controller', [['KeyStep 37', 'Keyboard controller'], ['KeyStep Pro', 'Keyboard / sequencer'], ['KeyLab 49 MkII', 'Keyboard controller']]);
  gen('keys', 'Arturia', 'Synth', [['MiniFreak', 'Hybrid synth'], ['PolyBrute', 'Analog polysynth']]);
  gen('keys', 'Akai Professional', 'Controller', [['MPK Mini MK3', 'Compact keyboard controller'], ['MPK249', 'Keyboard controller'], ['MPK261', 'Keyboard controller']]);
  gen('keys', 'M-Audio', 'Controller', [['Keystation 49 MK3', 'Keyboard controller'], ['Keystation 88 MK3', 'Keyboard controller'], ['Hammer 88 Pro', 'Weighted controller']]);
  gen('keys', 'Behringer', 'Synth', [['Crave', 'Semi-modular synth'], ['Pro-1', 'Analog synth'], ['2600', 'Semi-modular synth']]);
  gen('keys', 'Elektron', 'Synth', [['Digitone', 'FM synth'], ['Digitone II', 'FM synth'], ['Analog Four MKII', 'Analog synth'], ['Syntakt', 'Drum / synth machine']]);
  gen('keys', 'Teenage Engineering', 'Synth', [['OP-1 field', 'Portable synth / sampler']]);
  // bass
  gen('bass', 'Ampeg', 'Amp head', [['PF-350', '350W head'], ['SVT-3 PRO', '450W head']]);
  gen('bass', 'Ampeg', 'Cabinet', [['SVT-212AV', '2x12 cabinet'], ['PF-410HLF', '4x10 cabinet']]);
  gen('bass', 'Ampeg', 'Preamp / DI pedal', [['SCR-DI', 'Preamp / DI pedal']]);
  gen('bass', 'Aguilar', 'Amp head', [['Tone Hammer 350', '350W head'], ['Tone Hammer 700', '700W head'], ['AG 700', '700W head']]);
  gen('bass', 'Aguilar', 'Cabinet', [['DB 410', '4x10 cabinet']]);
  gen('bass', 'Markbass', 'Combo', [['CMD 151P', '1x15 combo']]);
  gen('bass', 'Markbass', 'Amp head', [['Little Mark Tube 800', 'Hybrid head']]);
  gen('bass', 'Markbass', 'Cabinet', [['Standard 102HF', '2x10 cabinet'], ['NY 122', '2x12 cabinet']]);
  gen('bass', 'Hartke', 'Amp head', [['LX8500', '500W head']]);
  gen('bass', 'Hartke', 'Combo', [['Kickback KB12', '1x12 combo']]);
  gen('bass', 'Boss', 'Preamp / DI pedal', [['ODB-3', 'Bass overdrive'], ['GEB-7', 'Bass equaliser'], ['LMB-3', 'Bass limiter enhancer']]);
  gen('bass', 'MXR', 'Preamp / DI pedal', [['M80 Bass D.I.+', 'Preamp / DI pedal']]);
  gen('bass', 'Electro-Harmonix', 'Preamp / DI pedal', [['Bass Big Muff Pi', 'Fuzz']]);
  gen('bass', 'Fender', 'Bass guitar', [['American Professional II Precision Bass', 'Bass guitar'], ['American Professional II Jazz Bass', 'Bass guitar'], ['American Ultra Jazz Bass', 'Bass guitar'], ['Player Plus Jazz Bass', 'Bass guitar'], ['Mustang Bass PJ', 'Short-scale bass']]);
  gen('bass', 'Squier', 'Bass guitar', [['Classic Vibe 60s Jazz Bass', 'Bass guitar'], ['Classic Vibe 70s Jazz Bass', 'Bass guitar'], ['Affinity Precision Bass PJ', 'Bass guitar']]);
  gen('bass', 'Music Man', 'Bass guitar', [['StingRay Special', 'Bass guitar'], ['StingRay 5', 'Five-string bass']]);
  gen('bass', 'Ibanez', 'Bass guitar', [['SR305E', 'Five-string bass'], ['SR600E', 'Bass guitar']]);
  gen('bass', 'Yamaha', 'Bass guitar', [['BB434', 'Bass guitar'], ['BB734A', 'Bass guitar'], ['TRBX305', 'Five-string bass']]);
  gen('bass', 'Gibson', 'Bass guitar', [['Thunderbird', 'Bass guitar']]);
  gen('bass', 'Hofner', 'Bass guitar', [['500/1 Violin Bass', 'Bass guitar']]);
  // instruments
  gen('instruments', 'Yamaha', 'Woodwind', [['YAS-480', 'Alto saxophone'], ['YAS-62', 'Alto saxophone'], ['YTS-480', 'Tenor saxophone'], ['YTS-62', 'Tenor saxophone']]);
  gen('instruments', 'Yamaha', 'Acoustic guitar', [['APX600', 'Acoustic-electric guitar'], ['FS-TA', 'TransAcoustic guitar'], ['C40', 'Classical guitar']]);
  gen('instruments', 'Yamaha', 'Strings', [['SV-250', 'Silent violin'], ['SV-130', 'Silent violin']]);
  gen('instruments', 'Taylor', 'Acoustic guitar', [['GS Mini-e', 'Acoustic-electric guitar'], ['Academy 12e', 'Acoustic-electric guitar'], ['814ce', 'Acoustic-electric guitar'], ['224ce', 'Acoustic-electric guitar']]);
  gen('instruments', 'Martin', 'Acoustic guitar', [['D-35', 'Acoustic guitar'], ['000-28', 'Acoustic guitar'], ['OM-28', 'Acoustic guitar'], ['D-X2E', 'Acoustic-electric guitar'], ['LX1E Little Martin', 'Travel acoustic-electric']]);
  gen('instruments', 'Gibson', 'Acoustic guitar', [['J-200 Standard', 'Acoustic guitar'], ['L-00 Standard', 'Acoustic guitar']]);
  gen('instruments', 'Guild', 'Acoustic guitar', [['D-55', 'Acoustic guitar'], ['F-30', 'Acoustic guitar']]);
  gen('instruments', 'Maton', 'Acoustic guitar', [['S60', 'Acoustic guitar'], ['SRS808', 'Acoustic-electric guitar'], ['EBW808', 'Acoustic-electric guitar']]);
  gen('instruments', 'Cole Clark', 'Acoustic guitar', [['Angel 2', 'Acoustic-electric guitar'], ['Fat Lady 2', 'Acoustic-electric guitar'], ['Little Lady 2', 'Acoustic-electric guitar']]);
  gen('instruments', 'Kala', 'Folk / traditional', [['KA-15S Soprano Ukulele', 'Ukulele'], ['KA-C Concert Ukulele', 'Ukulele']]);
  gen('instruments', 'Bach', 'Brass', [['TR300H2', 'Trumpet'], ['Stradivarius 180S37', 'Trumpet']]);
  gen('instruments', 'Buffet Crampon', 'Woodwind', [['R13', 'Clarinet'], ['E11', 'Clarinet']]);
  gen('instruments', 'Gemeinhardt', 'Woodwind', [['2SP', 'Flute']]);
  gen('instruments', 'Hohner', 'Folk / traditional', [['Special 20', 'Harmonica'], ['Marine Band 1896', 'Harmonica'], ['Blues Harp', 'Harmonica']]);
  gen('instruments', 'Lee Oskar', 'Folk / traditional', [['Major Diatonic', 'Harmonica']]);
  // percussion
  gen('percussion', 'LP', 'Shakers & small perc', [['Cyclops Tambourine LP151', 'Tambourine'], ['Black Beauty Cowbell LP204A', 'Cowbell'], ['Vibra-Slap LP015', 'Vibra-slap'], ['Cabasa LP234A', 'Cabasa']]);
  gen('percussion', 'LP', 'Hand drums', [['Matador Bongo M201', 'Bongos'], ['City Wood Conga', 'Conga']]);
  gen('percussion', 'Toca', 'Hand drums', [['Synergy Conga', 'Conga'], ['Player\'s Series Bongo', 'Bongos'], ['Freestyle Djembe', 'Djembe'], ['Player\'s Series Djembe', 'Djembe']]);
  gen('percussion', 'Meinl', 'Hand drums', [['Headliner Bongo', 'Bongos'], ['Headliner Conga', 'Conga']]);
  gen('percussion', 'Meinl', 'Cajon', [['Jumbo Bass Cajon', 'Cajon'], ['Pickup Cajon', 'Cajon with pickup']]);
  gen('percussion', 'Schlagwerk', 'Cajon', [['2inOne Cajon', 'Cajon']]);
  gen('percussion', 'Gon Bops', 'Hand drums', [['Fiesta Conga', 'Conga']]);
  gen('percussion', 'Yamaha', 'Mallet', [['YG-250D Glockenspiel', 'Glockenspiel'], ['YV-2700 Vibraphone', 'Vibraphone']]);
  gen('percussion', 'Musser', 'Mallet', [['M55 Vibraphone', 'Vibraphone']]);
  gen('percussion', 'Roland', 'Electronic percussion', [['TM-6 PRO', 'Trigger module'], ['TM-2', 'Trigger module']]);
  gen('percussion', 'Alesis', 'Electronic percussion', [['Strike MultiPad', 'Sample pad']]);
  gen('percussion', 'Pearl', 'Electronic percussion', [['Malletstation EM1', 'Mallet controller'], ['Mimic Pro', 'Drum module']]);
  // support
  gen('support', 'K&M', 'Stand', [['210/9', 'Mic stand'], ['17510 Memphis Pro', 'Guitar stand'], ['18820 Omega', 'Keyboard stand'], ['14760', 'Speaker stand']]);
  gen('support', 'Hercules', 'Stand', [['MS432B', 'Mic boom stand'], ['GS432B', 'Guitar stand']]);
  gen('support', 'Gravity', 'Stand', [['MS 43 B', 'Mic stand'], ['MS 4322 B', 'Mic stand'], ['MS 4321 B', 'Mic stand']]);
  gen('support', 'Ultimate Support', 'Stand', [['TS-90B', 'Speaker stand'], ['TS-100B', 'Speaker stand'], ['AX-48 Pro', 'Keyboard stand']]);
  gen('support', 'On-Stage', 'Stand', [['MS7701B', 'Mic stand'], ['KS7190', 'Keyboard stand']]);
  gen('support', 'Furman', 'Power', [['PL-8 C', 'Power conditioner'], ['SS-6B', 'Power strip'], ['PL-Pro C', 'Power conditioner']]);
  gen('support', 'Tripp Lite', 'Power', [['ISOBAR6ULTRA', 'Surge protector']]);
  gen('support', 'Pelican', 'Cases & storage', [['1450', 'Protector case'], ['1550', 'Protector case'], ['1600', 'Protector case'], ['1620', 'Protector case'], ['1650', 'Protector case']]);
  gen('support', 'Gator', 'Cases & storage', [['GR-4L', 'Rack case'], ['GR-6L', 'Rack case']]);
  gen('support', 'Peterson', 'Tuners', [['StroboClip HD', 'Clip-on strobe tuner'], ['StroboStomp HD', 'Pedal strobe tuner']]);
  gen('support', 'Korg', 'Tuners', [['Pitchblack Advance', 'Pedal tuner'], ['Pitchblack Custom', 'Pedal tuner']]);
  gen('support', 'Boss', 'Tuners', [['TU-3S', 'Pedal tuner']]);
  gen('support', 'Snark', 'Tuners', [['SN-8', 'Clip-on tuner']]);
  gen('support', "D'Addario", 'Tuners', [['NS Micro', 'Clip-on tuner']]);
  gen('support', 'TC Electronic', 'Tuners', [['PolyTune Clip', 'Clip-on tuner']]);
  gen('support', 'Mogami', 'Cables', [['W2534 Quad Mic Cable', 'Mic cable'], ['W2549', 'Mic cable']]);
  gen('support', 'Canare', 'Cables', [['L-4E6S Star-Quad', 'Mic cable']]);
  gen('support', 'Neutrik', 'Cables', [['NC3FXX', 'XLR female'], ['NC3MXX', 'XLR male'], ['NL4FX', 'speakON cable connector'], ['NE8MC', 'etherCON cable connector'], ['NAC3FCA', 'powerCON TRUE1 connector']]);
  gen('support', 'Behringer', 'Cables', [['CT100', 'Cable tester']]);
  gen('support', 'Shure', 'Misc', [['A27M', 'Stereo bar'], ['A55M', 'Shock mount'], ['A58WS', 'Windscreen'], ['A81WS', 'Windscreen']]);
  gen('support', 'Shurtape', 'Misc', [['P-665', "Gaffer's tape"]]);
  gen('support', 'Etymotic', 'Misc', [['ER20XS', 'Hearing protection']]);
  gen('support', 'Alpine', 'Misc', [['MusicSafe Pro', 'Hearing protection']]);
  gen('support', 'NTi Audio', 'Misc', [['XL2', 'Audio / SPL analyser']]);
  gen('support', 'Rational Acoustics', 'Misc', [['Smaart v9', 'Measurement software']]);
  // playback
  gen('playback', 'Pioneer DJ', 'DJ player', [['CDJ-TOUR1', 'Flagship multi-player'], ['XDJ-1000MK2', 'Multi-player'], ['XDJ-700', 'Multi-player'], ['XDJ-AZ', 'All-in-one DJ system'], ['OPUS-QUAD', 'All-in-one DJ system']]);
  gen('playback', 'Pioneer DJ', 'DJ mixer', [['DJM-S11', 'Battle mixer'], ['DJM-S9', 'Battle mixer'], ['DJM-S7', 'Battle mixer'], ['DJM-450', '2-ch mixer'], ['DJM-250MK2', '2-ch mixer']]);
  gen('playback', 'Pioneer DJ', 'Controller', [['DDJ-FLX4', 'DJ controller'], ['DDJ-REV7', 'DJ controller'], ['DDJ-REV1', 'DJ controller']]);
  gen('playback', 'Pioneer DJ', 'Turntable', [['PLX-1000', 'Direct-drive turntable'], ['PLX-500', 'Direct-drive turntable']]);
  gen('playback', 'Rane', 'Controller', [['Performer', 'DJ controller'], ['Four', 'DJ controller / mixer']]);
  gen('playback', 'Allen & Heath', 'DJ mixer', [['Xone:23', '2+2 mixer'], ['Xone:PX5', 'DJ mixer'], ['Xone:DB4', 'DJ mixer']]);
  gen('playback', 'Denon DJ', 'DJ player', [['SC5000 Prime', 'Media player'], ['Prime GO', 'Standalone DJ system']]);
  gen('playback', 'Denon DJ', 'Controller', [['SC LIVE 4', 'Standalone DJ controller'], ['SC LIVE 2', 'Standalone DJ controller']]);
  gen('playback', 'Native Instruments', 'Controller', [['Traktor Kontrol S4 MK3', 'DJ controller'], ['Traktor Kontrol S2 MK3', 'DJ controller'], ['Traktor Kontrol Z2', 'DJ mixer'], ['Traktor Kontrol X1 MK2', 'Effects controller']]);
  gen('playback', 'Roland', 'Controller', [['DJ-808', 'DJ controller'], ['DJ-505', 'DJ controller'], ['SP-404MKII', 'Sampler'], ['TR-8S', 'Rhythm performer'], ['MC-707', 'Groovebox'], ['MC-101', 'Groovebox']]);
  gen('playback', 'Akai Professional', 'Controller', [['APC40 MKII', 'Clip launcher'], ['APC mini MK2', 'Clip launcher'], ['Force', 'Standalone sampler / sequencer']]);
  gen('playback', 'Novation', 'Controller', [['Launchpad X', 'Grid controller'], ['Launchpad Pro MK3', 'Grid controller'], ['Launchpad Mini MK3', 'Grid controller'], ['Launch Control XL MK2', 'Fader / knob controller']]);
  gen('playback', 'Elgato', 'Controller', [['Stream Deck MK.2', 'Macro keys'], ['Stream Deck XL', 'Macro keys'], ['Stream Deck Mini', 'Macro keys'], ['Stream Deck +', 'Macro keys with dials']]);
  gen('playback', 'Behringer', 'Controller', [['X-Touch Compact', 'DAW controller'], ['X-Touch One', 'DAW controller'], ['FCB1010', 'MIDI foot controller'], ['BCR2000', 'MIDI controller']]);
  gen('playback', 'Apple', 'Laptop / computer', [['MacBook Air 13"', 'Laptop'], ['Mac Studio', 'Desktop'], ['iPad Pro 11"', 'Tablet']]);
  gen('playback', 'RME', 'Interface', [['Fireface UFX III', 'USB / MADI interface'], ['Fireface UFX+', 'USB / Thunderbolt interface']]);
  gen('playback', 'Focusrite', 'Interface', [['Scarlett Solo 4th Gen', 'USB interface'], ['Scarlett 4i4 4th Gen', 'USB interface'], ['Scarlett 16i16 4th Gen', 'USB interface'], ['Clarett+ 8Pre', 'USB interface']]);
  gen('playback', 'MOTU', 'Interface', [['UltraLite-mk5', 'USB interface'], ['828es', 'Thunderbolt / USB / AVB interface']]);
  gen('playback', 'Audient', 'Interface', [['iD14 MKII', 'USB interface'], ['iD44 MKII', 'USB interface']]);
  gen('playback', 'PreSonus', 'Interface', [['Studio 1824c', 'USB interface'], ['Studio 24c', 'USB interface']]);
  gen('playback', 'Behringer', 'Interface', [['UMC404HD', 'USB interface'], ['UMC1820', 'USB interface']]);
  gen('playback', 'Zoom', 'Recorder', [['H6 Essential', 'Handheld recorder'], ['F8n Pro', 'Field recorder']]);
  gen('playback', 'Tascam', 'Recorder', [['DR-40X', 'Handheld recorder'], ['DR-100MKIII', 'Handheld recorder'], ['SS-CDR200', 'CD / SD recorder']]);
  gen('playback', 'Ableton', 'Software', [['Live 12 Suite', 'DAW / performance software']]);
  gen('playback', 'Audio-Technica', 'Turntable', [['AT-LP120XUSB', 'Direct-drive turntable']]);
  gen('playback', 'Technics', 'Turntable', [['SL-1210MK7', 'Direct-drive turntable']]);

  // ===================== LIGHTING =====================
  // fixtures: gen(list, brand, kind, [[model, notes]])
  const fx = (brand, kind, models) => gen('fixtures', brand, kind, models.map(m => [m, '']));
  fx('Ayrton', 'Profile', ['Cobra', 'Rivale Profile', 'Karif-LT']);
  fx('Ayrton', 'Wash', ['Zonda 9 FX', 'Zonda 3 FX']);
  fx('Ayrton', 'Beam', ['Argo 6-FX']);
  fx('Ayrton', 'Pixel batten / LED bar', ['MagicBlade FX', 'MagicPanel FX']);
  fx('Elation', 'Profile', ['Artiste Picasso', 'Artiste Monet', 'Artiste DaVinci', 'Fuze Profile Z350']);
  fx('Elation', 'Hybrid', ['Proteus Hybrid']);
  fx('Elation', 'Wash', ['Proteus Maximus', 'Fuze Wash Z350', 'Platinum FLX']);
  fx('Elation', 'Spot', ['Platinum HFX']);
  fx('Elation', 'LED panel / matrix', ['KL Panel XL']);
  fx('Elation', 'Fresnel', ['KL Fresnel 8']);
  fx('Elation', 'LED PAR', ['SIXPAR 200', 'SIXPAR 300']);
  fx('Elation', 'Pixel batten / LED bar', ['SIXBAR 1000']);
  fx('Vari-Lite', 'Spot', ['VL3500 Spot', 'VL3000 Spot', 'VL2500 Spot']);
  fx('Vari-Lite', 'Wash', ['VL3500 Wash FX', 'VL2500 Wash', 'VL2600 Wash', 'VL4000 BeamWash']);
  fx('Vari-Lite', 'Profile', ['VL2600 Profile']);
  fx('Vari-Lite', 'Beam', ['VL6000 Beam']);
  fx('Cameo', 'Wash', ['Zenit W600', 'Zenit W300', 'Thunder Wash 600 RGBW']);
  fx('Cameo', 'Beam', ['Zenit B200']);
  fx('Cameo', 'Pixel batten / LED bar', ['Pixbar 600 PRO']);
  fx('ETC', 'Ellipsoidal / profile (static)', ['Source Four Zoom 15-30', 'Source Four Zoom 25-50', 'Source Four 19°', 'Source Four 26°', 'Source Four 36°', 'Source Four 50°', 'Source Four Jr', 'Source Four Mini', 'Source Four Revolution']);
  fx('ETC', 'PAR (conventional)', ['Source Four PAR EA']);
  fx('High End Systems', 'Profile', ['SolaFrame Theatre', 'SolaFrame 2000', 'SolaSpot Pro 2000']);
  fx('High End Systems', 'Spot', ['Lonestar']);
  fx('Selecon', 'Fresnel', ['Rama Fresnel 1.2kW']);
  fx('Selecon', 'Ellipsoidal / profile (static)', ['Pacific 23-50']);
  fx('Robert Juliat', 'Follow spot', ['Lancelot', 'Aramis', 'Cyrano']);
  fx('Robert Juliat', 'Profile', ['Merlin']);
  fx('Chroma-Q', 'LED panel / matrix', ['Color Force II 72', 'Color Force II 48', 'Color Force II 12', 'Studio Force II 72']);
  fx('Clay Paky', 'Wash', ['K-Eye K10 HCR', 'K-Eye K20 HCR']);
  fx('Martin', 'Hybrid', ['RUSH MH 7 Hybrid']);
  fx('Martin', 'Profile', ['RUSH MH 5 Profile', 'RUSH MH 10 Profile']);
  fx('Martin', 'Wash', ['RUSH MH 6 Wash', 'RUSH PAR 2 RGBW Zoom']);
  fx('Martin', 'Pixel batten / LED bar', ['RUSH Batten 1 RGBW Zoom', 'VDO Sceptron 10', 'VDO Sceptron 20', 'VDO Sceptron 40']);
  fx('Robe', 'Profile', ['MMX Spot', 'DL7S Profile', 'DL4S Profile']);
  fx('Robe', 'Wash', ['MMX WashBeam', 'DL7F Wash', 'DL4F Wash', 'LEDWash 800', 'CycFX 8']);
  fx('Robe', 'Beam', ['LEDBeam 100', 'Spikie']);
  fx('Robe', 'LED PAR', ['ParFect 100']);
  fx('Robe', 'Follow spot', ['RoboSpot']);
  fx('GLP', 'Strobe', ['JDC1']);
  fx('Chauvet Professional', 'Profile', ['STRIKE 1', 'STRIKE 4']);
  fx('Chauvet Professional', 'Fresnel', ['Ovation E-910FC']);
  fx('Chauvet Professional', 'Cyc / flood', ['Ovation CYC 1 FC']);
  fx('Chauvet DJ', 'LED PAR', ['SlimPAR Pro H USB', 'SlimPAR Pro Q USB', 'SlimPAR Q12 BT', 'COLORdash Par-Quad 18']);
  fx('Chauvet DJ', 'Hybrid', ['Intimidator Hybrid 140SR']);
  fx('ADJ', 'Wash', ['Vizi CMY 300']);
  fx('Generic', 'LED PAR', ['LED PAR 64 RGBW', 'LED PAR 56 RGBW']);
  fx('Generic', 'Pixel batten / LED bar', ['LED Bar 1m RGBW', 'LED Batten (pixel)']);
  fx('Generic', 'Fresnel', ['575W Fresnel', '650W Fresnel']);
  fx('Generic', 'Strobe', ['UV flood / blacklight']);
  fx('Generic', 'Spot', ['Pinspot (LED)']);

  // lxControl
  gen('lxControl', 'Luminex', 'Network switch', [['GigaCore 10'], ['GigaCore 14'], ['GigaCore 16Xt'], ['GigaCore 26i'], ['GigaCore 30i'], ['LumiCore']]);
  gen('lxControl', 'DMXking', 'Node', [['eDMX2 PRO'], ['eDMX1 MAX'], ['eDMX4 MAX'], ['LeDMX4 PRO'], ['ultraDMX Micro']]);
  gen('lxControl', 'Pathway Connectivity', 'Node', [['Pathport Octo'], ['Pathport Quad']]);
  gen('lxControl', 'Enttec', 'Node', [['ODE Mk3'], ['Octo MK2']]);
  gen('lxControl', 'Enttec', 'DMX interface', [['DMX USB Pro'], ['DMX USB Pro Mk2'], ['Open DMX USB']]);
  gen('lxControl', 'Pharos', 'Node', [['LPC X'], ['TPC']]);
  gen('lxControl', 'Obsidian', 'Node', [['NETRON EN12'], ['NETRON EN6'], ['NETRON EN2']]);
  gen('lxControl', 'Goddard Design', 'Test tool', [['DMXter4 RDM']]);
  gen('lxControl', 'Chauvet DJ', 'Wireless DMX', [['D-Fi Hub'], ['D-Fi USB']]);
  gen('lxControl', 'DMXCAT', 'Wireless DMX', [['DMXCAT', 'Wireless DMX tester']]);
  gen('lxControl', 'Jands', 'Dimmer', [['HP6'], ['HP24']]);
  gen('lxControl', 'Zero 88', 'Dimmer', [['Betapack 3']]);
  gen('lxControl', 'Generic', 'DMX splitter', [['DMX opto splitter (4-way)'], ['DMX opto splitter (8-way)']]);
  gen('lxControl', 'Generic', 'Power distro', [['63A 3-phase to 32A x4 distro'], ['32A 3-phase to 15A x6 distro'], ['Camlock 400A 3-phase distro'], ['10A 6-way power board'], ['15A 6-way power board']]);
  gen('lxControl', 'Prolyte', 'Truss', [['X30V'], ['X30D'], ['S36V'], ['S36R']]);
  gen('lxControl', 'Global Truss', 'Truss', [['F23'], ['F24'], ['F34P'], ['F44P'], ['ST-132'], ['ST-180']]);
  gen('lxControl', 'Eurotruss', 'Truss', [['FD33'], ['FD44'], ['HD34']]);
  gen('lxControl', 'Litec', 'Truss', [['QX30SA'], ['QX30SAP']]);
  gen('lxControl', 'CM', 'Motor / hoist', [['Lodestar XL 1T'], ['Lodestar 2T'], ['Lodestar 1/4T'], ['Lodestar 1/8T']]);
  gen('lxControl', 'Liftket', 'Motor / hoist', [['D8+ 250'], ['D8+ 500'], ['D8+ 1000']]);

  // atmos
  gen('atmos', 'Antari', 'Hazer', [['HZ-100'], ['HZ-200']]);
  gen('atmos', 'Antari', 'Fogger', [['Z-800 II']]);
  gen('atmos', 'Look Solutions', 'Fogger', [['Viper Deluxe'], ['Tiny FX'], ['Tiny S'], ['Tiny CX']]);
  gen('atmos', 'MDG', 'Hazer', [['MAX 3000 APS']]);
  gen('atmos', 'Martin', 'Fogger', [['Magnum 2500 HZ']]);
  gen('atmos', 'Chauvet DJ', 'Low fog', [['Geyser P5'], ['Geyser P7'], ['Geyser RGB'], ['Geyser T6']]);
  gen('atmos', 'Generic', 'Fogger', [['Fog machine 1500W'], ['Fog machine 3000W']]);
  gen('atmos', 'Generic', 'Hazer', [['Haze machine (water-based)'], ['Haze machine (oil-based)']]);
  gen('atmos', 'Generic', 'Low fog', [['Low-fog chiller'], ['Dry ice machine']]);

  // sfx
  gen('sfx', 'Magic FX', 'CO2', [['Stadium Shot'], ['Smoke Jet']]);
  gen('sfx', 'Magic FX', 'Confetti / streamer', [['Super Blaster']]);
  gen('sfx', 'Antari', 'Snow / foam / bubbles', [['B-100X']]);
  gen('sfx', 'Antari', 'Flame', [['FT-50']]);
  gen('sfx', 'Generic', 'Confetti / streamer', [['Confetti launcher (electric)'], ['Confetti cannon (handheld, compressed air)'], ['Streamer launcher (electric)'], ['Confetti blower (fan)']]);
  gen('sfx', 'Generic', 'Snow / foam / bubbles', [['Bubble machine'], ['Foam machine'], ['Snow machine (large)'], ['Snow machine (small)']]);
  gen('sfx', 'Generic', 'Flame', [['Flame projector (gas)']]);
  gen('sfx', 'Generic', 'CO2', [['CO2 handheld gun'], ['CO2 jet (6 m)']]);
  gen('sfx', 'Generic', 'Spark machine (cold spark)', [['Cold spark machine']]);
  gen('sfx', 'Generic', 'Pyro firing system', [['Pyro firing system (wireless)']]);
  gen('sfx', 'Generic', 'Fan', [['Fan (large wind)'], ['Fan (small stage)']]);

  // video
  const vd = (brand, kind, models) => gen('video', brand, kind, models.map(m => [m, '']));
  vd('NovaStar', 'LED processor', ['VX6s', 'VX16s', 'MCTRL R5', 'MCTRL700', 'MCTRL600', 'MCTRL300', 'COEX MX30']);
  vd('NovaStar', 'LED processor', ['H2', 'H5', 'H9']);
  vd('Disguise', 'Media server', ['gx 2c', 'vx 2']);
  vd('Green Hippo', 'Media server', ['Hippotizer Boreal+', 'Hippotizer Karst+', 'Hippotizer Taiga+']);
  vd('Pixera', 'Media server', ['Pixera one', 'Pixera two', 'Pixera uno']);
  vd('Dataton', 'Media server', ['Watchpax 40', 'Watchpax 60', 'Watchout 7']);
  vd('Resolume', 'Media server', ['Avenue', 'Wire']);
  vd('Derivative', 'Media server', ['TouchDesigner']);
  vd('Barco', 'Vision switcher', ['S3-4K', 'EC-50', 'PDS-902']);
  vd('Barco', 'Projector', ['UDX-4K40', 'UDM-4K15', 'UDM-4K22', 'UDM-4K30']);
  vd('Analog Way', 'Vision switcher', ['Aquilon RS4', 'Ascender 48', 'VIO 4K']);
  vd('Roland', 'Vision switcher', ['V-1HD+', 'V-02HD MK II', 'VR-6HD', 'VR-50HD MK II']);
  vd('Blackmagic', 'Vision switcher', ['ATEM Mini', 'ATEM Mini Pro', 'ATEM Mini Pro ISO', 'ATEM Mini Extreme ISO']);
  vd('Blackmagic', 'Converter', ['Micro Converter BiDirectional SDI/HDMI 12G', 'Mini Converter UpDownCross HD', 'Teranex Mini SDI to HDMI 12G']);
  vd('Blackmagic', 'Router / matrix', ['Smart Videohub 20 x 20', 'Smart Videohub 12G 40x40']);
  vd('Blackmagic', 'Camera', ['Pocket Cinema Camera 6K Pro', 'Cinema Camera 6K']);
  vd('Panasonic', 'Camera', ['AW-UE80', 'AW-UE100', 'AW-UE40', 'AW-HE130', 'AW-HE40']);
  vd('Panasonic', 'Vision switcher', ['AV-UHS500', 'AV-HS410', 'AV-HLC100']);
  vd('Panasonic', 'Projector', ['PT-RZ31K', 'PT-RZ34K', 'PT-RQ50K', 'PT-RZ12K', 'PT-RZ790', 'PT-RZ990']);
  vd('Sony', 'Camera', ['BRC-X1000', 'BRC-H800', 'BRC-AM7', 'FX6', 'FX3', 'FX9', 'PXW-Z280', 'PXW-Z450']);
  vd('Canon', 'Camera', ['CR-N500', 'CR-N300', 'CR-N700', 'C70', 'C300 Mark III', 'XF605']);
  vd('PTZOptics', 'Camera', ['Move 4K', 'Link 4K', 'Move SE']);
  vd('BirdDog', 'Converter', ['P200', 'P4K', 'Mini', 'Flex 4K IN', 'Flex 4K OUT']);
  vd('NewTek', 'Vision switcher', ['TriCaster Mini X', 'TriCaster 2 Elite', 'TriCaster TC1']);
  vd('vMix', 'Vision switcher', ['vMix Pro', 'vMix 4K']);
  vd('OBS Project', 'Vision switcher', ['OBS Studio']);
  vd('Ross', 'Vision switcher', ['Carbonite Ultra', 'Carbonite Black', 'Carbonite Black Solo']);
  vd('Epson', 'Projector', ['EB-PU2010B', 'EB-PU1007B', 'EB-L1500U', 'EB-L20000U', 'EB-L30000U', 'EB-L610U']);
  vd('Christie', 'Projector', ['Boxer 4K30', 'Boxer 4K40', 'Boxer 2K30', 'Griffyn 4K32-RGB']);
  vd('Da-Lite', 'Screen', ['Fast-Fold Deluxe']);
  vd('Harkness', 'Screen', ['Perlux', 'Clearview']);
  vd('SmallHD', 'Confidence monitor', ['Cine 7', 'Indie 7', '702 Bright']);
  vd('Atomos', 'Confidence monitor', ['Ninja V', 'Ninja V+', 'Shinobi 7', 'Shogun 7']);
  vd('Blackmagic', 'Confidence monitor', ['SmartView HD', 'SmartView 4K G3']);
  vd('Decimator', 'Converter', ['MD-LX', 'MD-DUAL', 'DMON-QUAD', 'DMON-16S']);
  vd('AJA', 'Converter', ['Hi5-4K-Plus', 'Hi5-12G', 'FS-HDR', 'U-TAP HDMI', 'ROI-HDMI']);
  vd('AJA', 'Router / matrix', ['KUMO 1616-12G', 'KUMO 3232-12G']);
  vd('AJA', 'Recorder', ['Ki Pro Ultra 12G', 'HELO Plus']);
  vd('Teradek', 'Wireless video', ['Bolt 6 LT 750', 'Bolt 6 XT 1500']);
  vd('Hollyland', 'Wireless video', ['Mars 4K', 'Mars 300 Pro']);
})();
