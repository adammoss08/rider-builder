'use strict';
(function () {
  const add = (list, rows) => { const L = (App.GEAR[list] ||= []); const seen = new Set(L.map(r => (r.brand + ' ' + r.model).toLowerCase())); for (const r of rows) { const k = (r.brand + ' ' + r.model).toLowerCase(); if (!seen.has(k)) { seen.add(k); L.push(r); } } };
  const B = 'Phenyx Pro';
  const w = (model, kind, band, notes) => ({ brand: B, model, kind, band, notes });
  const s = (model, kind, notes) => ({ brand: B, model, kind, notes });
  const m = (model, kind, phantom, use) => ({ brand: B, model, kind, phantom, use });
  const c = (model, family, kind, io, notes) => ({ brand: B, model, kind, family, io, notes });

  add('wirelessMics', [
    // Combo systems and conference sets
    w('PTC-8', 'System (combo set)', '', '8 gooseneck conference mics, auto scan'),
    w('PTC-4', 'System (combo set)', '', '4 gooseneck conference mics, auto scan'),
    w('PTI-2', 'System (combo set)', '', 'Auto scan & sync, talkback, 2 handhelds'),
    w('PTU-4200-8H', 'System (combo set)', 'UHF', '8 channels, frequency hopping, handheld'),
    w('PTU-5200-4B', 'System (combo set)', 'UHF', '4 channels, frequency hopping, 4 bodypacks'),
    w('PTU-5200-2H2B', 'System (combo set)', 'UHF', '4 channels, frequency hopping, 2 handhelds + 2 bodypacks'),
    w('PTU-5200-4H', 'System (combo set)', 'UHF', '4 channels, frequency hopping, 4 handhelds'),
    w('PTU-52-2B', 'System (combo set)', 'UHF', '2 channels, frequency hopping, 2 bodypacks'),
    w('PTU-52-1H1B', 'System (combo set)', 'UHF', '2 channels, frequency hopping, 1 handheld + 1 bodypack'),
    w('PTU-52-2H', 'System (combo set)', 'UHF', '2 channels, frequency hopping, 2 handhelds'),
    w('PTV-2000-2H2B', 'System (combo set)', 'VHF', 'Fixed frequency, 4 channels, 2 handhelds + 2 bodypacks'),
    w('PTV-2000-4H', 'System (combo set)', 'VHF', 'Fixed frequency, 4 handhelds'),
    w('PTU-6000-4H4B', 'System (combo set)', 'UHF', '8 channels, auto scan, 4 handhelds + 4 bodypacks'),
    w('PTU-6000-8B', 'System (combo set)', 'UHF', '8 channels, auto scan, bodypacks'),
    w('PTU-7000-4B', 'System (combo set)', 'UHF', '4 channels, auto scan, bodypacks'),
    w('PTU-71-2B', 'System (combo set)', 'UHF', '2 channels, auto scan, bodypacks'),
    w('PTU-71-2H', 'System (combo set)', 'UHF', '2 channels, auto scan, handhelds'),
    w('PTU-1U-1H', 'System (combo set)', 'UHF', 'True diversity, 1 handheld'),
    w('PTU-2U-1H1B', 'System (combo set)', 'UHF', 'True diversity, 1 handheld + 1 bodypack'),
    w('PTU-2U-2H', 'System (combo set)', 'UHF', 'True diversity, 2 handhelds'),
    w('PTU-4000-8H', 'System (combo set)', 'UHF', '8 channels, fixed frequency, handhelds'),
    w('PTU-X', 'System (combo set)', 'UHF', 'Plug-on XLR transmitter + receiver, 16 UHF frequencies'),
    w('PTAU-2', 'System (combo set)', '', 'Dual channel, true diversity, jog dial, 2 handhelds'),
    w('PDP-2-2B', 'System (combo set)', '800/900 MHz', 'Digital portable, 2 bodypacks'),
    w('PDP-2-2H', 'System (combo set)', '800/900 MHz', 'Digital portable, 2 handhelds'),
    w('PDP-2-1H1B', 'System (combo set)', '800/900 MHz', 'Digital portable, 1 handheld + 1 bodypack'),
    w('PDP-1-1B', 'System (combo set)', '800/900 MHz', 'Digital portable, 1 bodypack'),
    w('PDP-1-1H', 'System (combo set)', '800/900 MHz', 'Digital portable, 1 handheld'),
    // Receivers
    w('PWR-5200', 'Receiver', 'UHF', '4-channel receiver for PTU-5200, frequency hopping'),
    w('PWR-52', 'Receiver', 'UHF', 'Dual receiver for PTU-52, frequency hopping'),
    w('PWR-5000', 'Receiver', 'UHF', 'Dual receiver for PTU-5000, fixed frequency'),
    w('PWR-4000', 'Receiver', 'UHF', '8-channel receiver for PTU-4000, fixed frequency'),
    w('PWR-2U', 'Receiver', 'UHF', 'Dual receiver for PTU-2U, true diversity'),
    w('PWR-1U', 'Receiver', 'UHF', 'Single receiver for PTU-1U, true diversity'),
    w('PWR-6000', 'Receiver', 'UHF', '8-channel receiver for PTU-6000, auto scan'),
    w('PWR-7000', 'Receiver', 'UHF', 'Quad receiver for PTU-7000, auto scan'),
    w('PWR-71', 'Receiver', 'UHF', 'Dual receiver for PTU-71, auto scan'),
    w('PWR-P', 'Receiver', '800/900 MHz', 'Receiver for PDP-1/2 digital systems'),
    // Handheld and bodypack transmitters
    w('PWH-I2', 'Handheld transmitter', '', 'Handheld for PTI-2'),
    w('PWH-4200', 'Handheld transmitter', 'UHF', 'For PTU-52/5200/4200'),
    w('PWB-4200', 'Bodypack transmitter', 'UHF', 'For PTU-52/5200/4200'),
    w('PWH-A2', 'Handheld transmitter', '', 'True diversity, for PTAU-2'),
    w('PWB-A2', 'Bodypack transmitter', '', 'True diversity, for PTAU-2'),
    w('PWH-P', 'Handheld transmitter', '800/900 MHz', 'Digital, for PDP-1/2'),
    w('PWB-P', 'Bodypack transmitter', '800/900 MHz', 'Digital, for PDP-1/2'),
    w('PWH-12', 'Handheld transmitter', 'UHF', 'For PTU-1U/2U'),
    w('PWB-12', 'Bodypack transmitter', 'UHF', 'For PTU-1U/2U'),
    w('PWH-5', 'Handheld transmitter', 'UHF', 'For PTU-51/5000/4000'),
    w('PWB-5', 'Bodypack transmitter', 'UHF', 'For PTU-51/5000/4000'),
    w('PWH-7', 'Handheld transmitter', 'UHF', 'For PTU-71/7000/6000'),
    w('PWB-7', 'Bodypack transmitter', 'UHF', 'For PTU-71/7000/6000'),
    w('PWH-2', 'Handheld transmitter', 'VHF', 'For PTV-2000'),
    w('PWB-2', 'Bodypack transmitter', 'VHF', 'For PTV-2000'),
    // Headset and lavalier capsules
    w('PH-15', 'Headset', '', 'Beige headset mic, 3-pin mini XLR'),
    w('2HM-BGE', 'Headset', '', 'Beige headset mic, 3-pin XLR, pack of 2'),
    w('2HM-BLK', 'Headset', '', 'Black headset mic, 3-pin XLR, pack of 2'),
    w('2LM-BGE', 'Lavalier', '', 'Beige lavalier mic, 3-pin XLR, pack of 2'),
    w('2LM-BLK', 'Lavalier', '', 'Black lavalier mic, 3-pin XLR, pack of 2'),
    w('1HM1LM-BGE', 'Headset', '', 'Headset + lavalier combo, beige, 3-pin XLR, pack of 2'),
    w('1HM1LM-BLK', 'Headset', '', 'Headset + lavalier combo, black, 3-pin XLR, pack of 2'),
  ]);

  add('iems', [
    s('PTM-10-Gen2', 'System (combo set)', 'Auto scan stereo, 1 bodypack'),
    s('PTM-10-4B', 'System (combo set)', 'Stereo, 4 bodypacks'),
    s('PTM-20', 'System (combo set)', 'Auto scan dual channel, 2 bodypacks'),
    s('PTM-11-2B', 'System (combo set)', 'Mono, 2 bodypacks, 1 loop output'),
    s('PTM-11-4B', 'System (combo set)', 'Mono, 4 bodypacks, 1 loop output'),
    s('PTM-22-4B', 'System (combo set)', 'Mono dual, 4 bodypacks, 2 loop outputs'),
    s('PTM-33-4B', 'System (combo set)', 'Mono quad, 4 bodypacks, 4 loop outputs'),
    s('PDP-M', 'System (combo set)', 'Portable stereo, 16 UHF frequencies'),
    s('PME-20', 'Earphones', 'Hybrid dual driver (10mm dynamic + balanced armature), 22 ohm'),
    s('PMT-10', 'Transmitter', 'Stereo transmitter for PTM-10 (500/900 MHz)'),
    s('PMT-11', 'Transmitter', 'Mono transmitter for PTM-11 (500/900 MHz)'),
    s('PMT-22', 'Transmitter', 'Dual mono transmitter for PTM-22 (500/900 MHz)'),
    s('PMT-33', 'Transmitter', 'Quad mono transmitter for PTM-33 (500/900 MHz)'),
    s('PMT-P-900', 'Transmitter', 'Digital 24-bit/48kHz transmitter for PDP-M'),
    s('PMR-1', 'Bodypack receiver', 'Stereo bodypack receiver for PTM-10 (500/900 MHz)'),
    s('PMR-1-G2', 'Bodypack receiver', 'Stereo bodypack receiver for PTM-10 Gen2 & PTM-20'),
    s('PMR-2', 'Bodypack receiver', 'Mono bodypack receiver for PTM-11/22/33 (500/900 MHz)'),
    s('PMR-P-900', 'Bodypack receiver', 'Bodypack receiver for PDP-M, 16 UHF channels'),
  ]);

  add('mics', [
    m('PDM33', 'Dynamic', false, 'Bass/kick drum mic, cardioid'),
    m('PDM34', 'Dynamic', false, 'Snare/tom drum mic, cardioid'),
  ]);

  add('consoles', [
    c('PTL-800', 'Phenyx Pro', 'Analogue console', '6 XLR/LINE + stereo TRS in; 2 AUX, 1 BUS, 2 phones, 3 XLR main out (L, R, SUB)', '8-channel, 16 DSP effects, Bluetooth'),
    c('PTL-600', 'Phenyx Pro', 'Analogue console', '4 XLR/LINE + stereo TRS in; 2 AUX, 1 BUS, 2 phones, 3 XLR main out (L, R, SUB)', '6-channel, 16 DSP effects, Bluetooth, USB audio'),
    c('PTX-15', 'Phenyx Pro', 'Analogue console', '4 mono XLR/line in (+48V), USB playback', '4-channel, 3-band EQ per channel, 16 DSP effects, Bluetooth'),
  ]);

  add('speakers', [
    s('PS-M1', 'Talkback / cue speaker', '65W compact powered speaker, XLR/LINE I/O, adjustable EQ'),
  ]);

  add('support', [
    // Stands and holders
    s('MA-S1', 'Stands', 'Adjustable mic stand with large tray and dual mic clips'),
    s('MA-H1', 'Stands', '8-slot multi-mic holder for wired and wireless mics'),
    // Cases and storage
    s('PRCSE-6UD', 'Cases & storage', '19" rack case for wireless systems, IEMs, amps'),
    s('PRCSE-4U', 'Cases & storage', '19" shallow rack case for wireless systems, IEMs, amps'),
    s('PRDWR-2U', 'Cases & storage', 'Metal locking rack drawer with pre-cut foam'),
    s('PCSE-XL', 'Cases & storage', 'Extra large carrying case, 3-layer foam'),
    s('PCSE-L', 'Cases & storage', 'Large carrying case, double-layer foam'),
    s('PCSE-M', 'Cases & storage', 'Medium carrying case, single-layer foam'),
    s('BA-1', 'Cases & storage', 'Neoprene bodypack transmitter pouch'),
    s('BA-2', 'Cases & storage', 'Leather bodypack transmitter pouch'),
    // Cables
    s('PCBL-4IN1', 'Cables', '4-channel XLR snake, 3/6/10 ft'),
    s('PCBL-QR4IN1', 'Cables', '4-channel TRS snake, 3/6/10 ft'),
    s('PTA-CBL', 'Cables', '1/4" TS to TS audio cable, pack of 2'),
    s('ANTK-HR2A', 'Cables', 'BNC connecting cables 50cm for front-mounting antennas'),
    s('ANTK-CBL', 'Cables', 'BNC/TNC connecting cables 50cm for front-mounting antennas'),
    // Misc accessories
    s('PTA-WDS5', 'Misc', 'Reusable thick foam mic covers, pack of 5'),
    s('PTA-GRL1', 'Misc', 'Woven mesh silver mic grille, pack of 2'),
    s('PTA-GRL-12', 'Misc', 'Woven mesh grille for PTU-1U/2U, pack of 2'),
    s('PTA-GRL-52', 'Misc', 'Woven mesh silver grille for PTU-52/5200, pack of 2'),
    s('PTA-GRL-5', 'Misc', 'Woven mesh silver grille for PTU-5000/4000/51, pack of 2'),
    s('PTA-GRL-7', 'Misc', 'Woven mesh silver grille for PTU-71/7000/6000, pack of 2'),
    s('PTA-BCVR-12', 'Misc', 'Battery cover for PTU-1U/2U, pack of 2'),
    s('PTA-BCVR-52', 'Misc', 'Battery cover for PTU-52/5200, pack of 2'),
    s('PTA-BCVR-5', 'Misc', 'Battery cover for PTU-5000/4000, pack of 2'),
    s('PTA-BCVR-7', 'Misc', 'Battery cover for PTU-71/7000/6000, pack of 2'),
    s('PTA-BCLP', 'Misc', 'Bodypack metal clip, pack of 5'),
    s('PTA-ARR', 'Misc', 'Anti-rolling rubber protection rings, pack of 8'),
    s('ANTK-RE', 'Misc', 'Metal rack ears for rackmount antenna kit, pack of 2'),
    s('PTA-ADP-A2', 'Misc', 'Power adapter for PTAU-2'),
    s('PTA-ADP-L6', 'Misc', 'Power adapter for PTL-600/800 mixers'),
    s('PTA-ADP-X', 'Misc', 'Power adapter for PTX/PTL mixers'),
    s('PTA-ADP-225', 'Misc', 'Power adapter for PAS-225X antenna distribution'),
    s('PTA-ADP1', 'Misc', 'Power adapter for wireless systems'),
    s('PWM-10', 'Misc', 'Dual-channel wired IEM amplifier, stereo/mono mode'),
  ]);

  add('rf', [
    // Antennas
    s('ANTB/ANTT', 'Antenna', 'UHF antenna, pack of 2 (500/900 MHz)'),
    s('ANTL-1U', 'Antenna', 'Bodypack antenna for PTU-1U/2U, pack of 2'),
    s('PAS-82', 'Antenna', 'Directional antenna paddles for PAS-225X'),
    // Antenna distribution
    s('PAS-225', 'Antenna distribution', 'Wireless receiver for PAS-225X antenna distribution'),
    s('PAS-225X', 'Antenna distribution', 'UHF antenna distribution bundle (not for IEM systems)'),
    s('PAS-227X', 'Antenna distribution', 'UHF 4-way antenna combiner bundle for IEM systems'),
    s('ANTK-SBS-4', 'Antenna distribution', 'BNC side-by-side rackmount antenna kit'),
    s('ANTK-FR4A', 'Antenna distribution', 'BNC antenna kit with 4 connecting cables, front-mount'),
  ]);
})();
