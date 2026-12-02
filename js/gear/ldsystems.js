'use strict';
// LD Systems (Adam Hall Group) range. Sourced from ld-systems.com series and category pages and Adam Hall's brand index, Apr-Nov 2026 snapshot.
// Rows are deduped against existing entries by brand+model. Items marked unconfirmed in notes were seen in a listing without full specs.
(function () {
  const add = (list, rows) => { const L = (App.GEAR[list] ||= []); const seen = new Set(L.map(r => (r.brand + ' ' + r.model).toLowerCase())); for (const r of rows) { const k = (r.brand + ' ' + r.model).toLowerCase(); if (!seen.has(k)) { seen.add(k); L.push(r); } } };

  add('speakers', [
    // ICOA (installation-grade PA, passive and active, plus PRO line)
    { brand: 'LD Systems', model: 'ICOA 12', kind: 'Point source', notes: '12" passive coaxial PA loudspeaker' },
    { brand: 'LD Systems', model: 'ICOA 15', kind: 'Point source', notes: '15" passive coaxial PA loudspeaker' },
    { brand: 'LD Systems', model: 'ICOA 12 A', kind: 'Powered PA speaker', notes: '12" coaxial, active' },
    { brand: 'LD Systems', model: 'ICOA 15 A', kind: 'Powered PA speaker', notes: '15" coaxial, active' },
    { brand: 'LD Systems', model: 'ICOA 12 A BT', kind: 'Powered PA speaker', notes: '12" coaxial, active, Bluetooth, 1200 W peak / 300 W RMS' },
    { brand: 'LD Systems', model: 'ICOA 15 A BT', kind: 'Powered PA speaker', notes: '15" coaxial, active, Bluetooth, 1200 W peak / 300 W RMS' },
    { brand: 'LD Systems', model: 'ICOA PRO 12 A', kind: 'Powered PA speaker', notes: '12" coaxial, active, Bluetooth and app control, 2000 W peak / 1000 W RMS' },
    { brand: 'LD Systems', model: 'ICOA PRO 15 A', kind: 'Powered PA speaker', notes: '15" coaxial, active, Bluetooth and app control, 3000 W peak / 1500 W RMS' },
    { brand: 'LD Systems', model: 'ICOA SUB 15 A', kind: 'Sub', notes: '15" powered bass-reflex subwoofer' },
    { brand: 'LD Systems', model: 'ICOA SUB 18 A', kind: 'Sub', notes: '18" powered bass-reflex subwoofer' },
    { brand: 'LD Systems', model: 'ICOA PRO SUB 21 A', kind: 'Sub', notes: '21" powered bass-reflex subwoofer, 3000 W peak / 1500 W RMS' },

    // MAUI G3 / P900
    { brand: 'LD Systems', model: 'MAUI 44 G3 MIX', kind: 'Column', notes: '4-way active cardioid column with digital mixer, 3600 W peak / 1800 W RMS' },
    { brand: 'LD Systems', model: 'MAUI 66 G3', kind: 'Column', notes: '4-way active cardioid column, 3800 W peak / 1900 W RMS' },
    { brand: 'LD Systems', model: 'MAUI 44 G3 SUB', kind: 'Sub', notes: '15" active extension subwoofer for MAUI 44 G3' },
    { brand: 'LD Systems', model: 'MAUI 66 G3 SUB', kind: 'Sub', notes: '18" active extension subwoofer for MAUI 66 G3' },
    { brand: 'LD Systems', model: 'MAUI 11 G3 MIX', kind: 'Column', notes: 'Compact column with mixer; listed in catalogue grid, specs unconfirmed' },
    { brand: 'LD Systems', model: 'MAUI P900', kind: 'Column', notes: 'Active column PA, 2800 W peak / 1400 W RMS; colourways W, G, B' },

    // STINGER G3 (sets not listed; single cabinets only)
    { brand: 'LD Systems', model: 'STINGER 8 A G3', kind: 'Powered PA speaker', notes: '8" 2-way active' },
    { brand: 'LD Systems', model: 'STINGER 10 A G3', kind: 'Powered PA speaker', notes: '10" 2-way active' },
    { brand: 'LD Systems', model: 'STINGER 12 A G3', kind: 'Powered PA speaker', notes: '12" 2-way active' },
    { brand: 'LD Systems', model: 'STINGER 15 A G3', kind: 'Powered PA speaker', notes: '15" 2-way active' },
    { brand: 'LD Systems', model: 'STINGER 28 A G3', kind: 'Powered PA speaker', notes: '2 x 8" 2-way active' },
    { brand: 'LD Systems', model: 'STINGER SUB 15 A G3', kind: 'Sub', notes: '15" active bass-reflex subwoofer' },
    { brand: 'LD Systems', model: 'STINGER SUB 18 A G3', kind: 'Sub', notes: '18" active bass-reflex subwoofer' },
    { brand: 'LD Systems', model: 'STINGER 8 G3', kind: 'Point source', notes: '8" passive 2-way' },
    { brand: 'LD Systems', model: 'STINGER 10 G3', kind: 'Point source', notes: '10" passive 2-way' },
    { brand: 'LD Systems', model: 'STINGER 12 G3', kind: 'Point source', notes: '12" passive 2-way' },
    { brand: 'LD Systems', model: 'STINGER 15 G3', kind: 'Point source', notes: '15" passive' },
    { brand: 'LD Systems', model: 'STINGER 28 G3', kind: 'Point source', notes: '2 x 8" passive 2-way' },
    { brand: 'LD Systems', model: 'STINGER SUB 15 G3', kind: 'Sub', notes: '15" passive bass-reflex subwoofer' },
    { brand: 'LD Systems', model: 'STINGER SUB 18 G3', kind: 'Sub', notes: '18" passive bass-reflex subwoofer' },
    { brand: 'LD Systems', model: 'MIX 10 A G3', kind: 'Powered PA speaker', notes: '10" active 2-way with 7-channel mixer, 800 W peak / 400 W RMS' },
    { brand: 'LD Systems', model: 'MIX 6 A G3', kind: 'Powered PA speaker', notes: 'Active 2-way with 4-channel mixer, 560 W peak / 160 W RMS' },

    // DAVE G4X (2.1 powered systems)
    { brand: 'LD Systems', model: 'DAVE 10 G4X', kind: 'Powered PA speaker', notes: 'Compact 2.1 powered system, 340 W RMS' },
    { brand: 'LD Systems', model: 'DAVE 12 G4X', kind: 'Powered PA speaker', notes: 'Compact 2.1 powered system' },
    { brand: 'LD Systems', model: 'DAVE 15 G4X', kind: 'Powered PA speaker', notes: 'Compact 2.1 powered system, dual tweeters' },
    { brand: 'LD Systems', model: 'DAVE 18 G4X', kind: 'Powered PA speaker', notes: 'Compact 2.1 powered system, 18" sub, 2000 W RMS' },

    // CURV 500 (beyond the base CURV 500 entry)
    { brand: 'LD Systems', model: 'CURV 500 TS', kind: 'Line array', notes: 'Compact touring array, about 1000 W RMS' },
    { brand: 'LD Systems', model: 'CURV 500 PS', kind: 'Line array', notes: 'Portable array power set, about 920 W RMS' },
    { brand: 'LD Systems', model: 'CURV 500 S2', kind: 'Line array', notes: 'Passive array satellite pair' },
    { brand: 'LD Systems', model: 'CURV 500 D SAT', kind: 'Line array', notes: 'Passive duplex satellite' },
    { brand: 'LD Systems', model: 'CURV 500 I SUB', kind: 'Sub', notes: '10" installation subwoofer, 200 W' },

    // MAILA (modular line array)
    { brand: 'LD Systems', model: 'MAILA XXL', kind: 'Line array', notes: 'Compact line array system, 20 kW RMS' },
    { brand: 'LD Systems', model: 'MAILA XL', kind: 'Line array', notes: 'Compact line array system, 17.5 kW RMS' },
    { brand: 'LD Systems', model: 'MAILA L', kind: 'Line array', notes: 'Compact line array system, 15 kW RMS' },
    { brand: 'LD Systems', model: 'MAILA M', kind: 'Line array', notes: 'Compact line array system, 10 kW RMS' },
    { brand: 'LD Systems', model: 'MAILA S', kind: 'Line array', notes: 'Compact line array system, 7.5 kW RMS' },
    { brand: 'LD Systems', model: 'MAILA SAT', kind: 'Line array', notes: 'Passive array satellite' },
    { brand: 'LD Systems', model: 'MAILA SAT X', kind: 'Front fill', notes: 'Passive nearfill or array satellite' },
    { brand: 'LD Systems', model: 'MAILA COL', kind: 'Column', notes: '4 x 6.5" powered column speaker' },
    { brand: 'LD Systems', model: 'MAILA COL P', kind: 'Column', notes: 'Passive column module, 4 x 6.5"' },
    { brand: 'LD Systems', model: 'MAILA SUB 15 F', kind: 'Sub', notes: '15" flyable active bass-reflex subwoofer' },
    { brand: 'LD Systems', model: 'MAILA SUB 15 FP', kind: 'Sub', notes: '15" flyable passive bass-reflex subwoofer' },
    { brand: 'LD Systems', model: 'MAILA SUB', kind: 'Sub', notes: '2 x 15" powered bandpass subwoofer' },
    { brand: 'LD Systems', model: 'MAILA SUB P', kind: 'Sub', notes: '2 x 15" passive bandpass subwoofer' },

    // SAT G2 (installation)
    { brand: 'LD Systems', model: 'SAT 262 G2', kind: 'Point source', notes: 'Passive installation speaker, 2 x 6.5"' },
    { brand: 'LD Systems', model: 'SAT 442 G2', kind: 'Point source', notes: 'Passive installation speaker, 4 x 4"' },
    { brand: 'LD Systems', model: 'SAT 242 G2', kind: 'Point source', notes: 'Passive installation speaker, 2 x 4"' },
    { brand: 'LD Systems', model: 'SAT 62 G2', kind: 'Point source', notes: 'Passive installation monitor, 6.5" (pair)' },
    { brand: 'LD Systems', model: 'SAT 82 G2', kind: 'Point source', notes: 'Passive installation monitor, 8"' },
    { brand: 'LD Systems', model: 'SAT 42 G2', kind: 'Point source', notes: 'Passive installation monitor, 4" (pair)' },
    { brand: 'LD Systems', model: 'SAT 62 A G2', kind: 'Powered PA speaker', notes: 'Active installation monitor, 6.5"' },
    { brand: 'LD Systems', model: 'SAT 82 A G2', kind: 'Powered PA speaker', notes: 'Active installation monitor, 8"' },
    { brand: 'LD Systems', model: 'SUB 88', kind: 'Sub', notes: 'Passive 2 x 8" subwoofer' },
    { brand: 'LD Systems', model: 'SUB 88 A', kind: 'Sub', notes: 'Active 2 x 8" subwoofer' },

    // MON G3 (stage monitors)
    { brand: 'LD Systems', model: 'MON 8 A G3', kind: 'Wedge', notes: '8" powered coaxial stage monitor' },
    { brand: 'LD Systems', model: 'MON 10 A G3', kind: 'Wedge', notes: '10" powered coaxial stage monitor, 1200 W peak / 300 W RMS' },
    { brand: 'LD Systems', model: 'MON 12 A G3', kind: 'Wedge', notes: '12" powered coaxial stage monitor, 1200 W peak / 300 W RMS' },
    { brand: 'LD Systems', model: 'MON 15 A G3', kind: 'Wedge', notes: '15" powered coaxial stage monitor, 1200 W peak / 300 W RMS' },

    // Amplifiers, DSP amps and installation amps
    { brand: 'LD Systems', model: 'DSP 44 K', kind: 'Amplifier', notes: '4-channel Dante DSP power amplifier' },
    { brand: 'LD Systems', model: 'DSP 45 K', kind: 'Amplifier', notes: '4-channel power amplifier with DSP' },
    { brand: 'LD Systems', model: 'DSP 44 K RACK', kind: 'Amplifier', notes: '4-channel Dante DSP amp with patchbay, 19" rack case' },
    { brand: 'LD Systems', model: 'DSP 45 K RACK', kind: 'Amplifier', notes: '4-channel DSP amp with patchbay, 3U rack case' },
    { brand: 'LD Systems', model: 'ADA 12K4', kind: 'Amplifier', notes: '4-channel amplifier with DSP and Dante' },
    { brand: 'LD Systems', model: 'ADA 8K4', kind: 'Amplifier', notes: '4-channel amplifier with DSP and Dante' },
    { brand: 'LD Systems', model: 'DEEP2 4950', kind: 'Amplifier', notes: 'PA power amp, 4 x 810 W at 4 ohm' },
    { brand: 'LD Systems', model: 'DEEP2 2400 X', kind: 'Amplifier', notes: 'PA power amp, 2 x 1200 W at 2 ohm' },
    { brand: 'LD Systems', model: 'DEEP2 1600', kind: 'Amplifier', notes: 'PA power amp, 2 x 800 W at 2 ohm' },
    { brand: 'LD Systems', model: 'DEEP2 600', kind: 'Amplifier', notes: 'PA power amp, 2 x 300 W at 2 ohm' },
    { brand: 'LD Systems', model: 'XS 700', kind: 'Amplifier', notes: 'Class D PA amp, 2 x 350 W at 4 ohm' },
    { brand: 'LD Systems', model: 'XS 400', kind: 'Amplifier', notes: 'Class D PA amp, 2 x 200 W at 4 ohm' },
    { brand: 'LD Systems', model: 'XS 200', kind: 'Amplifier', notes: 'Class D PA amp, 2 x 100 W at 4 ohm' },
    { brand: 'LD Systems', model: 'IPA 424 T', kind: 'Amplifier', notes: '4-channel DSP installation amp, 4 x 240 W, 70/100 V' },
    { brand: 'LD Systems', model: 'IPA 412 T', kind: 'Amplifier', notes: '4-channel DSP installation amp, 4 x 120 W, 70/100 V' },
    { brand: 'LD Systems', model: 'CURV 500 I AMP', kind: 'Amplifier', notes: '4-channel Class D installation amp' },
    { brand: 'LD Systems', model: 'MAILA SPA', kind: 'Amplifier', notes: 'Power amp for up to eight MAILA satellites' },
    { brand: 'LD Systems', model: 'AMP 205', kind: 'Amplifier', notes: '2-channel mini installation amp, 2 x 50 W at 4 ohm' },
    { brand: 'LD Systems', model: 'AMP 205 D', kind: 'Amplifier', notes: 'Dante-enabled 2 x 50 W installation amp' },
    { brand: 'LD Systems', model: 'AMP 205 AV', kind: 'Amplifier', notes: 'HDMI audio de-embedder with 2 x 50 W amp' },
    { brand: 'LD Systems', model: 'AMP 405', kind: 'Amplifier', notes: '4-channel Class D mini installation amp, 4 x 50 W' },
    { brand: 'LD Systems', model: 'AMP 106 T', kind: 'Amplifier', notes: '1-channel mini installation amp, 60 W, 70/100 V' },
    { brand: 'LD Systems', model: 'IMA 240', kind: 'Amplifier', notes: 'Installation mixing amp, 240 W at 4 ohm / 100 V / 70 V' },
    { brand: 'LD Systems', model: 'IMA 120', kind: 'Amplifier', notes: 'Installation mixing amp, 120 W' },
    { brand: 'LD Systems', model: 'IMA 60', kind: 'Amplifier', notes: 'Installation mixing amp, 65 W' },
    { brand: 'LD Systems', model: 'IMA 30', kind: 'Amplifier', notes: 'Installation mixing amp, 35 W' },
  ]);

  add('consoles', [
    { brand: 'LD Systems', model: 'ZONE 624', kind: 'Rack / stagebox mixer', family: 'LD Systems', io: '', notes: '4-zone 19" mixer, 3U' },
    { brand: 'LD Systems', model: 'PRE ST 1', kind: 'Rack / stagebox mixer', family: 'LD Systems', io: '4 ch', notes: '4-channel stereo mixer preamp' },
  ]);

  add('wirelessMics', [
    // U518 / U506 / U508 / U505 / U306 / U305 / U308 combo sets
    { brand: 'LD Systems', model: 'U518 BPHH 2', kind: 'System (combo set)', band: '1785-1800 MHz', notes: '2 bodypacks, 2 headsets' },
    { brand: 'LD Systems', model: 'U518 HBH 2', kind: 'System (combo set)', band: '1785-1800 MHz', notes: 'Bodypack, headset and dynamic handheld' },
    { brand: 'LD Systems', model: 'U518 HHC 2', kind: 'System (combo set)', band: '1785-1800 MHz', notes: '2 condenser handhelds' },
    { brand: 'LD Systems', model: 'U518 BPH 2', kind: 'System (combo set)', band: '1785-1800 MHz', notes: 'Dual bodypack and headset' },
    { brand: 'LD Systems', model: 'U506 BPHH 2', kind: 'System (combo set)', band: '655-679 MHz', notes: '2 bodypacks, 2 headsets' },
    { brand: 'LD Systems', model: 'U506 HBH 2', kind: 'System (combo set)', band: '655-679 MHz', notes: 'Bodypack, headset and dynamic handheld' },
    { brand: 'LD Systems', model: 'U506 BPL 2', kind: 'System (combo set)', band: '655-679 MHz', notes: '2 bodypacks, 2 lavaliers' },
    { brand: 'LD Systems', model: 'U506 HHC 2', kind: 'System (combo set)', band: '655-679 MHz', notes: '2 condenser handhelds' },
    { brand: 'LD Systems', model: 'U506 BPH 2', kind: 'System (combo set)', band: '655-679 MHz', notes: 'Dual bodypack and headset' },
    { brand: 'LD Systems', model: 'U506 CS 4', kind: 'System (combo set)', band: '', notes: '4-channel wireless conference system (FM, installation)' },
    { brand: 'LD Systems', model: 'U508 BPHH 2', kind: 'System (combo set)', band: '823-832 / 863-865 MHz', notes: '2 bodypacks, 2 headsets' },
    { brand: 'LD Systems', model: 'U508 HBH 2', kind: 'System (combo set)', band: '823-832 / 863-865 MHz', notes: 'Bodypack, headset and dynamic handheld' },
    { brand: 'LD Systems', model: 'U508 BPL 2', kind: 'System (combo set)', band: '823-832 / 863-865 MHz', notes: '2 bodypacks, 2 lavaliers' },
    { brand: 'LD Systems', model: 'U508 HHC 2', kind: 'System (combo set)', band: '823-832 / 863-865 MHz', notes: '2 condenser handhelds' },
    { brand: 'LD Systems', model: 'U508 BPH 2', kind: 'System (combo set)', band: '823-832 / 863-865 MHz', notes: 'Dual bodypack and headset' },
    { brand: 'LD Systems', model: 'U508 CS 4', kind: 'System (combo set)', band: '', notes: '4-channel wireless conference system (FM, installation)' },
    { brand: 'LD Systems', model: 'U505 BPHH 2', kind: 'System (combo set)', band: '584-608 MHz', notes: '2 bodypacks, 2 headsets' },
    { brand: 'LD Systems', model: 'U505 HBH 2', kind: 'System (combo set)', band: '584-608 MHz', notes: 'Bodypack, headset and dynamic handheld' },
    { brand: 'LD Systems', model: 'U505 BPL 2', kind: 'System (combo set)', band: '584-608 MHz', notes: '2 bodypacks, 2 lavaliers' },
    { brand: 'LD Systems', model: 'U505 HHC 2', kind: 'System (combo set)', band: '584-608 MHz', notes: '2 condenser handhelds' },
    { brand: 'LD Systems', model: 'U505 BPH 2', kind: 'System (combo set)', band: '584-608 MHz', notes: 'Dual bodypack and headset' },
    { brand: 'LD Systems', model: 'U505 HHD 2', kind: 'System (combo set)', band: '584-608 MHz', notes: 'Dual system, 2 dynamic handhelds' },
    { brand: 'LD Systems', model: 'U505 CS 4', kind: 'System (combo set)', band: '584-608 MHz', notes: '4-channel wireless conference system (FM, installation)' },
    { brand: 'LD Systems', model: 'U505.1 HHD 2 US', kind: 'System (combo set)', band: '512-542 MHz (USA only)', notes: 'Dual dynamic handheld, USA version' },
    { brand: 'LD Systems', model: 'U504.7 BPH 2 US', kind: 'System (combo set)', band: '470-490 MHz (USA only)', notes: 'Dual bodypack and headset, USA version' },
    { brand: 'LD Systems', model: 'U306 HBH 2', kind: 'System (combo set)', band: '655-679 MHz', notes: 'Bodypack, headset and dynamic handheld' },
    { brand: 'LD Systems', model: 'U306 HHD 2', kind: 'System (combo set)', band: '655-679 MHz', notes: 'Dual system, 2 dynamic handhelds' },
    { brand: 'LD Systems', model: 'U306 BPH 2', kind: 'System (combo set)', band: '655-679 MHz', notes: 'Dual system, 2 bodypacks and 2 headsets' },
    { brand: 'LD Systems', model: 'U306 BPW', kind: 'Bodypack transmitter', band: '655-679 MHz', notes: 'Bodypack with brass instrument mic' },
    { brand: 'LD Systems', model: 'U305 HBH 2', kind: 'System (combo set)', band: '584-608 MHz', notes: 'Bodypack, headset and dynamic handheld' },
    { brand: 'LD Systems', model: 'U305 BPH 2', kind: 'System (combo set)', band: '584-608 MHz', notes: 'Dual system, 2 bodypacks and 2 headsets' },
    { brand: 'LD Systems', model: 'U305 BPW', kind: 'Bodypack transmitter', band: '584-608 MHz', notes: 'Bodypack with brass instrument mic' },
    { brand: 'LD Systems', model: 'U308 HBH 2', kind: 'System (combo set)', band: '823-832 / 863-865 MHz', notes: 'Bodypack, headset and dynamic handheld' },
    { brand: 'LD Systems', model: 'U308 HHD 2', kind: 'System (combo set)', band: '823-832 / 863-865 MHz', notes: 'Dual system, 2 dynamic handhelds' },
    { brand: 'LD Systems', model: 'U308 BPH 2', kind: 'System (combo set)', band: '823-832 / 863-865 MHz', notes: 'Dual system, 2 bodypacks and 2 headsets' },
    { brand: 'LD Systems', model: 'U308 BPW', kind: 'Bodypack transmitter', band: '823-832 / 863-865 MHz', notes: 'Bodypack with brass instrument mic' },
    { brand: 'LD Systems', model: 'U305.1 BPH 2 US', kind: 'System (combo set)', band: '512-542 MHz (USA only)', notes: 'Dual bodypack and headset, USA version' },
    // WIN 42 (B5 band)
    { brand: 'LD Systems', model: 'WIN 42 BPG 2 B 5', kind: 'System (combo set)', band: 'B5 584-607 MHz', notes: '2 belt packs with guitar cables (instrument)' },
    { brand: 'LD Systems', model: 'WIN 42 HHC 2 B 5', kind: 'System (combo set)', band: 'B5', notes: '2 condenser handhelds' },
    { brand: 'LD Systems', model: 'WIN 42 BPH 2', kind: 'System (combo set)', band: '', notes: 'Dual belt packs and headsets; band not confirmed' },
  ]);

  add('iems', [
    // U500 / U300 IEM combos
    { brand: 'LD Systems', model: 'U506 IEM', kind: 'System (combo set)', band: '655-679 MHz', notes: '1 transmitter, 1 receiver' },
    { brand: 'LD Systems', model: 'U505 IEM HP', kind: 'System (combo set)', band: '584-608 MHz', notes: 'Transmitter, receiver and in-ear headphones' },
    { brand: 'LD Systems', model: 'U506 IEM HP', kind: 'System (combo set)', band: '655-679 MHz', notes: 'Transmitter, receiver and in-ear headphones' },
    { brand: 'LD Systems', model: 'U508 IEM HP', kind: 'System (combo set)', band: '823-832 / 863-865 MHz', notes: 'Transmitter, receiver and in-ear headphones' },
    { brand: 'LD Systems', model: 'U505 IEM BUNDLE', kind: 'System (combo set)', band: '584-608 MHz', notes: '1 transmitter, 2 bodypack receivers' },
    { brand: 'LD Systems', model: 'U506 IEM BUNDLE', kind: 'System (combo set)', band: '655-679 MHz', notes: '1 transmitter, 2 bodypack receivers' },
    { brand: 'LD Systems', model: 'U508 IEM BUNDLE', kind: 'System (combo set)', band: '823-832 / 863-865 MHz', notes: '1 transmitter, 2 bodypack receivers' },
    { brand: 'LD Systems', model: 'U505 IEM T', kind: 'Transmitter', band: '584-608 MHz', notes: 'IEM transmitter' },
    { brand: 'LD Systems', model: 'U506 IEM T', kind: 'Transmitter', band: '655-679 MHz', notes: 'IEM transmitter' },
    { brand: 'LD Systems', model: 'U508 IEM T', kind: 'Transmitter', band: '823-832 / 863-865 MHz', notes: 'IEM transmitter' },
    { brand: 'LD Systems', model: 'U505 IEM R', kind: 'Bodypack receiver', band: '584-608 MHz', notes: 'IEM bodypack receiver' },
    { brand: 'LD Systems', model: 'U506 IEM R', kind: 'Bodypack receiver', band: '655-679 MHz', notes: 'IEM bodypack receiver' },
    { brand: 'LD Systems', model: 'U508 IEM R', kind: 'Bodypack receiver', band: '823-832 / 863-865 MHz', notes: 'IEM bodypack receiver' },
    { brand: 'LD Systems', model: 'U505.1 IEM US', kind: 'System (combo set)', band: '512-542 MHz (USA only)', notes: '1 transmitter, 1 receiver, USA version' },
    { brand: 'LD Systems', model: 'U504.7 IEM US', kind: 'System (combo set)', band: '470-490 MHz (USA only)', notes: '1 transmitter, 1 receiver, USA version' },
    { brand: 'LD Systems', model: 'U505.1 IEM R US', kind: 'Bodypack receiver', band: '512-542 MHz (USA only)', notes: 'USA-only receiver' },
    { brand: 'LD Systems', model: 'U504.7 IEM R US', kind: 'Bodypack receiver', band: '470-490 MHz (USA only)', notes: 'USA-only receiver' },
    { brand: 'LD Systems', model: 'IE HP 2', kind: 'Earphones', band: '', notes: 'Professional in-ear headphones, 32 ohm' },
    // MEI G2
    { brand: 'LD Systems', model: 'MEI 100 G2', kind: 'System (combo set)', band: '823-832 / 863-865 MHz (retailer listings)', notes: 'Wireless in-ear system with transmitter and receiver; band from retailers, confirm before rider use' },
    { brand: 'LD Systems', model: 'MEI 1000 G2 BUNDLE', kind: 'System (combo set)', band: '823-832 / 863-865 MHz', notes: '2 belt packs and 2 in-ear headsets' },
    { brand: 'LD Systems', model: 'MEI 1000 G2 B5 BUNDLE', kind: 'System (combo set)', band: '584-608 MHz', notes: '2 belt packs and 2 in-ear headsets' },
    { brand: 'LD Systems', model: 'MEI 1000 G2 B6 BUNDLE', kind: 'System (combo set)', band: '655-679 MHz', notes: '2 belt packs and 2 in-ear headsets' },
  ]);

  add('mics', [
    { brand: 'LD Systems', model: 'D 1001', kind: 'Dynamic', phantom: false, use: 'Vocal (discontinued, archived by Adam Hall)' },
  ]);

  add('dis', [
    // LDI 02 phantom power unconfirmed; set false until checked
    { brand: 'LD Systems', model: 'LDI 02', kind: 'Active DI', phantom: false, use: 'Instrument (1 channel)' },
  ]);

  add('support', [
    // Stands and mounts
    { brand: 'LD Systems', model: 'DAVE 10 G4X STAND', kind: 'Stands', notes: 'Steel loudspeaker stand, round base' },
    { brand: 'LD Systems', model: 'DAVE 10 G4X DUAL STAND', kind: 'Stands', notes: 'Speaker rod with mounting fork' },
    { brand: 'LD Systems', model: 'DAVE G4X T-Bar L', kind: 'Stands', notes: 'Mounting fork for DAVE 12/15/18 G4X' },
    { brand: 'LD Systems', model: 'CURV 500 SSB', kind: 'Stands', notes: 'Steel speaker stand base' },
    { brand: 'LD Systems', model: 'CURV 500 TMB', kind: 'Stands', notes: 'Truss mount for satellites, 20 kg max' },
    { brand: 'LD Systems', model: 'CURV 500 WM BL', kind: 'Stands', notes: 'Tilt and swivel wall mount for up to six satellites' },
    { brand: 'LD Systems', model: 'CURV 500 DB W', kind: 'Stands', notes: 'Adjustable steel distance rod' },
    { brand: 'LD Systems', model: 'MAILA SUB 15 FB', kind: 'Stands', notes: 'Flying bracket for MAILA SUB 15 F/FP, 300 kg max' },
    { brand: 'LD Systems', model: 'SAT WMB 10 B', kind: 'Stands', notes: 'Wall mount for speakers, black, die-cast aluminium' },
    { brand: 'LD Systems', model: 'SAT 262 G2 WMB', kind: 'Stands', notes: 'Swivel wall mount for SAT 262 G2' },
    { brand: 'LD Systems', model: 'EasyMount', kind: 'Stands', notes: 'Steel truss suspension bracket, 28 kg max (LDEBG3TMB)' },
    { brand: 'LD Systems', model: 'STINGER G3 WMB', kind: 'Stands', notes: 'Wall bracket for 12" and 15" STINGER G3' },
    { brand: 'LD Systems', model: 'ICOA 12 UB', kind: 'Stands', notes: 'Black universal mounting bracket for ICOA 12 / PRO 12' },
    { brand: 'LD Systems', model: 'ICOA 15 UB', kind: 'Stands', notes: 'Black universal mounting bracket for ICOA 15 / PRO 15' },
    // Cases and covers
    { brand: 'LD Systems', model: 'MAUI P900 FLIGHTCASE', kind: 'Cases & storage', notes: 'Birch multiplex flight case for MAUI P900' },
    { brand: 'LD Systems', model: 'MAUI P900 SAT BAG', kind: 'Cases & storage', notes: 'Padded carry bag for MAUI P900 column' },
    { brand: 'LD Systems', model: 'CURV 500 SAT BAG', kind: 'Cases & storage', notes: 'Padded transport bag for four satellites' },
    { brand: 'LD Systems', model: 'CURV 500 TS SAT BAG', kind: 'Cases & storage', notes: 'Padded carry bag for TS duplex satellites' },
    { brand: 'LD Systems', model: 'CURV 500 I SUB BAG', kind: 'Cases & storage', notes: 'Carrying bag for installation sub' },
    { brand: 'LD Systems', model: 'DAVE 10 G4X BAG SET', kind: 'Cases & storage', notes: 'Transport set with trolley' },
    { brand: 'LD Systems', model: 'DAVE 12 G4X BAG SET', kind: 'Cases & storage', notes: 'Castor board and protective covers' },
    { brand: 'LD Systems', model: 'DAVE 15 G4X BAG SET', kind: 'Cases & storage', notes: 'Castor board and protective covers' },
    { brand: 'LD Systems', model: 'DAVE 18 G4X BAG SET', kind: 'Cases & storage', notes: 'Castor board and protective covers' },
    { brand: 'LD Systems', model: 'ICOA 12 PC', kind: 'Cases & storage', notes: 'Padded protective cover for ICOA 12 / PRO 12' },
    { brand: 'LD Systems', model: 'ICOA 15 PC', kind: 'Cases & storage', notes: 'Padded protective cover for ICOA 15 / PRO 15' },
    { brand: 'LD Systems', model: 'ICOA SUB 15 PC', kind: 'Cases & storage', notes: 'Padded protective cover for ICOA SUB 15' },
    { brand: 'LD Systems', model: 'ICOA SUB 18 PC', kind: 'Cases & storage', notes: 'Padded protective cover for ICOA SUB 18' },
    { brand: 'LD Systems', model: 'STINGER SUB 15 G3 PC', kind: 'Cases & storage', notes: 'Padded protective cover for STINGER SUB 15 G3' },
    { brand: 'LD Systems', model: 'STINGER SUB 18 G3 PC', kind: 'Cases & storage', notes: 'Padded protective cover for STINGER SUB 18 G3' },
    { brand: 'LD Systems', model: 'MON 12 G3 PC', kind: 'Cases & storage', notes: 'Padded cover for MON 12 A G3' },
    { brand: 'LD Systems', model: 'MON 15 G3 PC', kind: 'Cases & storage', notes: 'Padded cover for MON 15 A G3' },
    { brand: 'LD Systems', model: 'ADA 12K4 TOURING RACK', kind: 'Cases & storage', notes: '12-channel amp rack with patch panel and power distribution' },
    { brand: 'LD Systems', model: 'ADA 12K4 SINGLE RACK', kind: 'Cases & storage', notes: '4-channel amp rack with patch panel' },
    { brand: 'LD Systems', model: 'ADA 8K4 SINGLE RACK', kind: 'Cases & storage', notes: '4-channel amp rack with patch panel' },
    // Cables
    { brand: 'LD Systems', model: 'CURV 500 CABLE 1', kind: 'Cables', notes: '2.2 m speaker cable' },
    { brand: 'LD Systems', model: 'CURV 500 CABLE 2', kind: 'Cables', notes: '3 m speaker cable, terminal block end' },
    { brand: 'LD Systems', model: 'CURV 500 CABLE 3', kind: 'Cables', notes: '10 m 5-pin XLR system cable' },
    { brand: 'LD Systems', model: 'CURV 500 CABLE 4', kind: 'Cables', notes: '8 m speaker cable' },
    // Misc: castor boards, adapters, DSP matrices, rack kits
    { brand: 'LD Systems', model: 'MAUI P900 CB', kind: 'Misc', notes: 'Castor board for MAUI P900 subwoofer' },
    { brand: 'LD Systems', model: 'CURV 500 TS CB', kind: 'Misc', notes: 'Castor board for CURV 500 TS subwoofer' },
    { brand: 'LD Systems', model: 'STINGER SUB 15 G3 CB', kind: 'Misc', notes: 'Castor board for STINGER SUB 15 G3' },
    { brand: 'LD Systems', model: 'STINGER SUB 18 G3 CB', kind: 'Misc', notes: 'Castor board for STINGER SUB 18 G3' },
    { brand: 'LD Systems', model: 'CURV 500 SLA', kind: 'Misc', notes: 'SmartLink adapter for up to six satellites, black' },
    { brand: 'LD Systems', model: 'CURV 500 SLA W', kind: 'Misc', notes: 'SmartLink adapter for up to six satellites, white' },
    { brand: 'LD Systems', model: 'ZONE X 1212', kind: 'Misc', notes: 'Hybrid DSP audio matrix, 12 in / 12 out' },
    { brand: 'LD Systems', model: 'ZONE X 1212 D', kind: 'Misc', notes: 'Hybrid DSP audio matrix, 12 in / 12 out, Dante' },
    { brand: 'LD Systems', model: 'NMP 8', kind: 'Misc', notes: '8x8 DSP matrix with AES67' },
    { brand: 'LD Systems', model: 'NMP 32', kind: 'Misc', notes: '32x32 DSP matrix with AES67' },
    { brand: 'LD Systems', model: 'U IEM RK', kind: 'Misc', notes: 'Rack mount kit for U500/U300 IEM receivers' },
  ]);
})();
