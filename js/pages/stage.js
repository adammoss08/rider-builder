'use strict';
// Stage Plot page. Item coords: metres, item centre, upstage at top (y=0), audience at bottom.
(() => {
  const { h, esc } = App;
  const FT = 3.28084;
  const E = (n) => +Number(n).toFixed(3);
  const r2 = (n) => Math.round(n * 100) / 100;

  /* ---------- library: [type, label, w, d, shape, (h cm)] ---------- */
  const SRC = {
    'Drums': [['kick', 'Kick drum', .6, .6, 'drum'], ['snare', 'Snare', .4, .4, 'drum'], ['tom', 'Rack tom', .4, .4, 'drum'], ['floor-tom', 'Floor tom', .5, .5, 'drum'],
      ['hihat', 'Hi-hat', .4, .4, 'cym'], ['ride', 'Ride cymbal', .5, .5, 'cym'], ['crash', 'Crash cymbal', .45, .45, 'cym'], ['kit', 'Drum kit', 2, 1.6, 'kit'],
      ['kit-double', 'Drum kit (double kick)', 2.2, 1.6, 'kit'], ['kit-electronic', 'Electronic kit', 1.6, 1.4, 'kit'], ['kit-cocktail', 'Cocktail kit', 1, .8, 'kit'], ['drum-throne', 'Drum throne', .4, .4, 'stool']],
    'Percussion': [['congas', 'Congas', .9, .5, 'ell'], ['bongos', 'Bongos', .5, .3, 'ell'], ['djembe', 'Djembe', .5, .5, 'drum'], ['timpani', 'Timpani', .8, .8, 'drum'],
      ['marimba', 'Marimba', 2.2, .8, 'keys'], ['vibes', 'Vibraphone', 1.6, .8, 'keys'], ['glock', 'Glockenspiel', 1, .5, 'keys'], ['perc-table', 'Percussion table', 1.8, .7, 'table'],
      ['cajon', 'Cajón', .4, .4, 'rect'], ['octapad', 'Octapad / SPD', .6, .4, 'rect'], ['gong', 'Gong', 1, .3, 'cym'], ['perc-rack', 'Percussion rack', 1.2, .6, 'rack']],
    'Guitar': [['gtr-pos', 'Electric guitar position', .6, .6, 'person'], ['gtr-ac-pos', 'Acoustic guitar position', .6, .6, 'person'], ['gtr-stand', 'Guitar stand', .3, .3, 'rect'],
      ['pedalboard', 'Pedalboard', .8, .4, 'table'], ['gtr-stool', 'Guitar stool', .4, .4, 'stool'], ['gtr-tech', 'Guitar tech station', 1, .6, 'table'], ['amp-switch', 'Amp switcher rack', .5, .4, 'rack']],
    'Bass': [['bass-pos', 'Bass position', .6, .6, 'person'], ['bass-upright', 'Upright bass', .5, .4, 'ell'], ['bass-stand', 'Bass stand', .3, .3, 'rect'],
      ['bass-pedals', 'Bass pedalboard', .6, .4, 'table'], ['bass-stool', 'Bass stool', .4, .4, 'stool'], ['bass-di', 'Bass DI / preamp', .3, .25, 'box']],
    'Keys': [['keys-88', 'Keyboard 88', 1.4, .5, 'keys'], ['keys-61', 'Keyboard 61', 1.1, .45, 'keys'], ['keys-2tier', 'Keyboard 2-tier', 1.4, .9, 'keys'], ['piano-grand', 'Grand piano', 1.5, 2, 'piano'],
      ['piano-baby', 'Baby grand', 1.5, 1.5, 'piano'], ['piano-upright', 'Upright piano', 1.5, .6, 'keys'], ['rhodes', 'Electric piano', 1.3, .6, 'keys'], ['organ', 'Organ', 1.2, .7, 'keys'],
      ['leslie', 'Leslie cabinet', .6, .6, 'amp'], ['synth-rack', 'Synth rack', .6, .5, 'rack'], ['keytar-pos', 'Keytar position', .6, .6, 'person'], ['keys-stool', 'Keys stool', .4, .4, 'stool']],
    'Brass & Strings': [['trumpet', 'Trumpet', .5, .5, 'person'], ['trombone', 'Trombone', .5, .5, 'person'], ['sax', 'Saxophone', .5, .5, 'person'], ['tuba', 'Tuba', .6, .6, 'person'],
      ['horn', 'French horn', .5, .5, 'person'], ['flute', 'Flute', .5, .5, 'person'], ['clarinet', 'Clarinet', .5, .5, 'person'], ['violin', 'Violin', .5, .5, 'person'],
      ['cello', 'Cello', .6, .6, 'person'], ['harp', 'Harp', 1, .5, 'ell'], ['music-stand', 'Music stand', .5, .3, 'rect'], ['orch-chair', 'Orchestra chair', .45, .45, 'stool']],
    'Folk & Traditional': [['accordion', 'Accordion', .5, .5, 'person'], ['fiddle', 'Fiddle', .5, .5, 'person'], ['banjo', 'Banjo', .5, .5, 'person'], ['mandolin', 'Mandolin / bouzouki', .5, .5, 'person'],
      ['bodhran', 'Bodhrán', .5, .5, 'drum'], ['pipes', 'Pipes / bagpipes', .6, .6, 'person'], ['didgeridoo', 'Didgeridoo', 1.5, .2, 'rect'], ['harmonium', 'Harmonium', 1, .6, 'keys']],
    'Amps': [['amp-combo', 'Guitar combo', .7, .4, 'amp'], ['amp-212', 'Guitar combo 2×12', .8, .4, 'amp'], ['cab-412', 'Guitar cab 4×12', .8, .4, 'amp'], ['amp-head', 'Amp head', .7, .3, 'rect'],
      ['bass-410', 'Bass cab 4×10', .6, .5, 'amp'], ['bass-810', 'Bass cab 8×10', .6, .6, 'amp'], ['bass-combo', 'Bass combo', .6, .5, 'amp'], ['keys-amp', 'Keyboard amp', .6, .4, 'amp'], ['ac-amp', 'Acoustic amp', .4, .3, 'amp']],
    'Vocals & Mics': [['mic-vocal', 'Vocal mic', .3, .3, 'mic'], ['mic-boom', 'Boom mic stand', .5, .5, 'mic'], ['mic-oh', 'Overhead mic', .3, .3, 'mic'], ['mic-choir', 'Choir mic', .3, .3, 'mic'],
      ['mic-pod', 'Podium mic', .3, .3, 'mic'], ['lectern', 'Lectern', .6, .5, 'rect'], ['mic-radio', 'Radio mic position', .4, .4, 'mic'], ['mic-ac', 'Acoustic instrument mic', .3, .3, 'mic'], ['di-box', 'DI box', .2, .15, 'box']],
    'Monitoring': [['wedge', 'Wedge', .7, .5, 'wedge'], ['wedge-dbl', 'Wedge (double)', 1.2, .5, 'wedge'], ['wedge-15', 'Wedge 15"', .8, .6, 'wedge'], ['sidefill', 'Sidefill', .7, .7, 'spk'],
      ['sidefill-stack', 'Sidefill stack', 1, .8, 'spk'], ['drumfill', 'Drum fill', 1, .6, 'spk'], ['drumsub', 'Drum sub', .8, .8, 'spk'], ['iem-rack', 'IEM rack', .6, .6, 'rack'],
      ['iem-tx', 'IEM transmitter', .5, .4, 'rack'], ['iem-ant', 'IEM antenna', .2, .2, 'tri'], ['mon-desk', 'Monitor world', 1.4, .9, 'table']],
    'PA': [['pa-stack', 'PA speaker', .8, .6, 'spk'], ['pa-sub', 'PA sub', .8, .8, 'spk'], ['pa-hang', 'PA hang', .6, .4, 'spk'], ['frontfill', 'Front fill', .5, .3, 'spk'],
      ['delay', 'Delay tower', .8, .8, 'spk'], ['foh', 'FOH mix position', 2, 1, 'table'], ['stagebox', 'Stage box', .5, .5, 'box'], ['snake', 'Splitter / snake', .6, .6, 'box'], ['nearfield', 'Nearfield', .4, .3, 'spk']],
    'DJ & Tech': [['dj-booth', 'DJ booth', 2, 1, 'table'], ['cdj', 'CDJ / controller', .35, .45, 'rect'], ['dj-mixer', 'DJ mixer', .3, .4, 'rect'], ['turntable', 'Turntable', .45, .4, 'rect'],
      ['laptop', 'Laptop table', 1.2, .6, 'table'], ['playback-rack', 'Playback rack', .6, .6, 'rack'], ['tech-table', 'Tech table', 1.2, .6, 'table'], ['tech-pos', 'Tech position', .5, .5, 'person'], ['tech-desk', 'Tech desk', 1.6, .8, 'table']],
    'Stage': [['riser-1x2', 'Riser 1 × 2 m', 1, 2, 'riser', 40], ['riser-2x2', 'Riser 2 × 2 m', 2, 2, 'riser', 40], ['riser-2x3', 'Riser 2 × 3 m', 2, 3, 'riser', 40], ['riser-3x3', 'Riser 3 × 3 m', 3, 3, 'riser', 40],
      ['riser-custom', 'Riser (custom)', 1, 1, 'riser', 40], ['stairs', 'Stairs', 1, 1, 'stairs'], ['catwalk', 'Catwalk', 4, .8, 'riser', 100], ['barrier', 'Crowd barrier', 2, .5, 'barrier'],
      ['thrust', 'Thrust', 6, 3, 'trap', 120], ['ramp', 'Ramp', 1.2, 2, 'stairs'], ['curtain', 'Wing curtain', 2, .15, 'rect']],
    'Lighting & Effects': [['truss-straight', 'Truss (straight)', 3, .3, 'truss'], ['truss-box', 'Truss (box)', 3, 3, 'tbox'], ['tower', 'Ground support tower', .5, .5, 'tbox'], ['spot', 'Spot', .3, .3, 'light'],
      ['wash', 'Wash', .3, .3, 'light'], ['beam', 'Beam', .3, .3, 'light'], ['strobe', 'Strobe', .5, .2, 'light'], ['blinder', 'Blinder', .5, .3, 'light'], ['hazer', 'Hazer', .4, .3, 'box'],
      ['lowfog', 'Low fog', .5, .4, 'box'], ['followspot', 'Followspot position', 1, 1, 'light']],
    'Video': [['led-wall', 'LED wall', 6, .3, 'screen'], ['imag', 'IMAG screen', 4, .4, 'screen'], ['projector', 'Projector', .6, .5, 'box'], ['cam', 'Camera position', .6, .6, 'cam'],
      ['conf-mon', 'Confidence monitor', .6, .15, 'screen'], ['video-desk', 'Video desk', 1.6, .8, 'table'], ['cam-jib', 'Camera jib', 3, .5, 'cam']],
    'Scenic': [['backdrop', 'Backdrop', 8, .1, 'rect'], ['kabuki', 'Kabuki drop', 8, .1, 'rect'], ['banner', 'Flown banner', 3, .1, 'rect'], ['set-piece', 'Set piece', 1.5, 1, 'rectx'],
      ['prop-table', 'Prop table', 1.2, .6, 'table'], ['drape-leg', 'Drape leg', 1, .15, 'rect']],
    'Power': [['distro', 'Power distro', .6, .5, 'box'], ['outlet32', '32A outlet', .25, .25, 'box'], ['gpo10', '10A GPO', .2, .2, 'box'], ['cable-ramp', 'Cable ramp', 1, .5, 'stairs'], ['power-drop', 'Power drop', .3, .3, 'box']],
    'Comms': [['talkback', 'Talkback station', .5, .4, 'box'], ['beltpack', 'Comms beltpack', .2, .2, 'box'], ['sm-desk', 'Stage manager desk', 1.2, .6, 'table'], ['comms-base', 'Comms base station', .5, .4, 'rack']],
    'People': [['performer', 'Performer marker', .5, .5, 'person'], ['vocalist', 'Lead vocalist', .5, .5, 'person'], ['md', 'Band leader / MD', .5, .5, 'person'], ['dancer', 'Dancer', .6, .6, 'person'],
      ['crew-pos', 'Crew position', .5, .5, 'person'], ['speaker-pos', 'Speaker', .5, .5, 'person']],
  };
  const LIB = (App.stageLibrary = Object.entries(SRC).flatMap(([cat, rows]) =>
    rows.map(([type, label, w, d, shape, hh]) => ({ type, label, cat, w, d, shape, ...(hh ? { h: hh } : {}) }))));
  const byType = Object.fromEntries(LIB.map((l) => [l.type, l]));

  /* ---------- drawing (string SVG, shared by live plan and print) ---------- */
  function icon(s, w, d) {
    const a = w / 2, b = d / 2, m = Math.min(a, b);
    const R = (x, y, ww, hh, ex = '') => `<rect x="${E(x)}" y="${E(y)}" width="${E(ww)}" height="${E(hh)}" ${ex}/>`;
    const C = (x, y, rx, ry = rx, ex = '') => `<ellipse cx="${E(x)}" cy="${E(y)}" rx="${E(rx)}" ry="${E(ry)}" ${ex}/>`;
    const L = (x1, y1, x2, y2) => `<line x1="${E(x1)}" y1="${E(y1)}" x2="${E(x2)}" y2="${E(y2)}"/>`;
    const PT = (pts) => `<polygon points="${pts.map(([x, y]) => `${E(x)},${E(y)}`).join(' ')}"/>`;
    const lines = (n, f) => Array.from({ length: n }, (_, i) => f(i / n)).join('');
    switch (s) {
      case 'ell': return C(0, 0, a, b);
      case 'drum': return C(0, 0, a, b) + C(0, 0, a * .72, b * .72);
      case 'cym': return C(0, 0, a, b) + C(0, 0, a * .12, b * .12);
      case 'kit': return C(0, -.35 * b, .4 * m) + C(-.3 * a, .2 * b, .2 * m) + C(-.25 * a, -.75 * b, .16 * m) + C(.25 * a, -.75 * b, .16 * m) +
        C(.65 * a, 0, .24 * m) + C(-.8 * a, -.2 * b, .15 * m) + C(-.6 * a, -.85 * b, .17 * m) + C(.75 * a, -.7 * b, .2 * m) + C(0, .7 * b, .13 * m);
      case 'wedge': return PT([[-.35 * w, -b], [.35 * w, -b], [a, b], [-a, b]]);
      case 'trap': return PT([[-a, -b], [a, -b], [.6 * a, b], [-.6 * a, b]]);
      case 'amp': return R(-a, -b, w, d) + C(0, .1 * d, m * .6);
      case 'keys': { const n = Math.min(24, Math.max(4, Math.round(w / .12))); return R(-a, -b, w, d) + lines(n - 1, (t) => L(-a + (t + 1 / n) * w, 0, -a + (t + 1 / n) * w, b)); }
      case 'piano': return PT([[-a, b], [-a, -b], [.2 * a, -b], [a, -.1 * b], [a, b]]) + L(-a, .55 * b, a, .55 * b);
      case 'riser': return R(-a, -b, w, d) + R(-a + .08 * m, -b + .08 * m, w - .16 * m, d - .16 * m, 'stroke-dasharray=".1 .08" fill="none"');
      case 'mic': return C(0, 0, a, b) + C(0, 0, a * .4, b * .4, 'fill-opacity="1"');
      case 'person': return C(0, .2 * b, a * .9, b * .6) + C(0, -.15 * b, m * .4, m * .4, 'fill-opacity=".5"');
      case 'tri': return PT([[0, -b], [a, b], [-a, b]]);
      case 'truss': { const horiz = w >= d, len = Math.max(w, d), n = Math.max(2, Math.round(len / .5)); let pts = [];
        for (let i = 0; i <= n; i++) { const t = -len / 2 + (i * len) / n, o = (i % 2 ? 1 : -1) * Math.min(a, b); pts.push(horiz ? `${E(t)},${E(o)}` : `${E(o)},${E(t)}`); }
        return R(-a, -b, w, d) + `<polyline fill="none" points="${pts.join(' ')}"/>`; }
      case 'tbox': return R(-a, -b, w, d, 'stroke-dasharray=".2 .1"') + R(-a * .85, -b * .85, w * .85, d * .85, 'fill="none"') + L(-a, -b, a, b) + L(-a, b, a, -b);
      case 'stairs': { const n = Math.max(3, Math.round(d / .25)); return R(-a, -b, w, d) + lines(n - 1, (t) => L(-a, -b + (t + 1 / n) * d, a, -b + (t + 1 / n) * d)); }
      case 'spk': return R(-a, -b, w, d) + C(0, -.25 * b, m * .45) + C(0, .35 * b, m * .25);
      case 'barrier': { const n = Math.max(2, Math.round(w / .25)); return R(-a, -b, w, d) + lines(n - 1, (t) => L(-a + (t + 1 / n) * w, -b, -a + (t + 1 / n) * w, b)); }
      case 'light': return C(0, 0, a, b) + L(-a, 0, a, 0) + L(0, -b, 0, b) + C(0, 0, a * .4, b * .4);
      case 'screen': return R(-a, -b, w, d) + R(-a + .1 * m, -b + .1 * m, Math.max(.01, w - .2 * m), Math.max(.01, d - .2 * m), 'fill="none"') + L(-a, -b, a, b);
      case 'cam': return R(-a, -b, w, d) + PT([[-a * .5, b], [a * .5, b], [0, b + .3 * m * 2]]);
      case 'rack': return R(-a, -b, w, d) + lines(3, (t) => L(-a, -b + (t + .25) * d * 4 / 3, a, -b + (t + .25) * d * 4 / 3));
      case 'box': return R(-a, -b, w, d) + L(-a, -b, a, b) + L(-a, b, a, -b);
      case 'table': return R(-a, -b, w, d) + R(-a + .1 * m, -b + .1 * m, Math.max(.01, w - .2 * m), Math.max(.01, d - .2 * m), 'fill="none"');
      case 'stool': return C(0, 0, a, b);
      case 'rectx': return R(-a, -b, w, d) + L(-a, -b, a, b) + L(-a, b, a, -b);
      default: return R(-a, -b, w, d);
    }
  }
  const iconG = (s, w, d, sw) => `<g fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="${E(sw)}" stroke-linejoin="round">${icon(s, w, d)}</g>`;

  const num = (v, dflt) => (Number.isFinite(+v) && +v > 0 ? +v : dflt);
  const dimTxt = (m, unit) => (unit === 'ft' ? `${r2(m * FT)} ft` : `${r2(m)} m`);
  const itemShape = (it) => byType[it.type]?.shape || 'rect';
  const itemDims = (it) => [num(it.w, .1), num(it.d, .1)];

  // opts: {print, sel}
  function planInner(st, o = {}) {
    const W = num(st.w, 10), D = num(st.d, 8), fs = Math.max(.22, Math.max(W, D) / 45), sw = fs / 9;
    const P = o.print;
    const fg = P ? '#000' : '#dfeff1', accent = P ? '#000' : '#16b8c4', gridMaj = P ? '#d8d8d8' : 'rgba(255,255,255,.16)', gridMin = 'rgba(255,255,255,.06)';
    let out = '';
    if (P) out += `<rect x="${E(-1.5)}" y="-1" width="${E(W + 3)}" height="${E(D + 2.7)}" fill="#fff"/>`;
    out += `<rect x="0" y="0" width="${E(W)}" height="${E(D)}" fill="${P ? '#fff' : 'rgba(255,255,255,.03)'}"/>`;
    let minor = '', major = '';
    for (let x = 0; x <= W + 1e-9; x += .5) (Number.isInteger(x) ? (major += `M${x} 0V${E(D)}`) : (minor += `M${x} 0V${E(D)}`));
    for (let y = 0; y <= D + 1e-9; y += .5) (Number.isInteger(y) ? (major += `M0 ${y}H${E(W)}`) : (minor += `M0 ${y}H${E(W)}`));
    if (!P) out += `<path d="${minor}" stroke="${gridMin}" stroke-width="${E(sw * .5)}" fill="none"/>`;
    out += `<path d="${major}" stroke="${gridMaj}" stroke-width="${E(sw * .6)}" fill="none"/>`;
    out += `<rect x="0" y="0" width="${E(W)}" height="${E(D)}" fill="none" stroke="${fg}" stroke-width="${E(sw * 2)}"/>`;
    const T = (x, y, txt, rot, extra = '') => `<text x="${E(x)}" y="${E(y)}" font-size="${E(fs)}" fill="${fg}" text-anchor="middle" font-family="sans-serif" ${rot ? `transform="rotate(${rot} ${E(x)} ${E(y)})"` : ''} ${extra}>${esc(txt)}</text>`;
    out += T(W / 2, -.45, 'UPSTAGE', 0, 'font-weight="bold"') + T(W / 2, D + 1.25, 'DOWNSTAGE · AUDIENCE', 0, 'font-weight="bold"');
    out += T(-.75, D / 2, 'STAGE RIGHT', -90, 'font-weight="bold"') + T(W + 1.2, D / 2, 'STAGE LEFT', 90, 'font-weight="bold"');
    out += `<path d="M0 ${E(D + .45)}H${E(W)}M0 ${E(D + .3)}V${E(D + .6)}M${E(W)} ${E(D + .3)}V${E(D + .6)}" stroke="${fg}" stroke-width="${E(sw)}" fill="none"/>` + T(W / 2, D + .42 + fs * .9, dimTxt(W, st.unit));
    out += `<path d="M${E(W + .45)} 0V${E(D)}M${E(W + .3)} 0H${E(W + .6)}M${E(W + .3)} ${E(D)}H${E(W + .6)}" stroke="${fg}" stroke-width="${E(sw)}" fill="none"/>` + T(W + .45 + fs * .9, D / 2, dimTxt(D, st.unit), 90);
    (st.items || []).forEach((it, i) => {
      const [w, d] = itemDims(it), rot = +it.rot || 0, rad = (rot * Math.PI) / 180;
      const hy = Math.abs(Math.sin(rad)) * w / 2 + Math.abs(Math.cos(rad)) * d / 2;
      const sel = !P && it.id === o.sel, col = sel ? '#ffd166' : accent;
      const fz = Math.max(.14, Math.min(fs * .8, Math.max(w, d) / Math.max(4, (it.label || '').length) * 1.6));
      out += `<g data-id="${esc(it.id)}" transform="translate(${E(+it.x || 0)} ${E(+it.y || 0)})" style="${P ? '' : 'cursor:move;touch-action:none;'}color:${col}">` +
        `<g transform="rotate(${E(rot)})">${P ? '' : `<rect x="${E(-w / 2 - .05)}" y="${E(-d / 2 - .05)}" width="${E(w + .1)}" height="${E(d + .1)}" fill="transparent" stroke="${sel ? col : 'none'}" stroke-dasharray=".1 .08" stroke-width="${E(sw)}"/>`}${iconG(itemShape(it), w, d, sw)}</g>` +
        (P ? `<text y="${E(fs * .3)}" font-size="${E(fs * .9)}" text-anchor="middle" font-weight="bold" font-family="sans-serif" fill="#000" stroke="#fff" stroke-width="${E(fs * .2)}" paint-order="stroke">${i + 1}</text>`
          : `<text y="${E(hy + fz * 1.05)}" font-size="${E(fz)}" text-anchor="middle" font-family="sans-serif" fill="#dfeff1" stroke="#0d1315" stroke-width="${E(fz * .25)}" paint-order="stroke" style="pointer-events:none">${esc(it.label || '')}</text>`) +
        `</g>`;
    });
    return out;
  }
  const viewBox = (st) => { const W = num(st.w, 10), D = num(st.d, 8); return [-1.6, -1, W + 3.2 + .4, D + 2.7]; };

  /* ---------- state / data ---------- */
  const unitSuffix = (st) => (st.unit === 'ft' ? 'ft' : 'm');
  const toUnit = (m, st) => r2(st.unit === 'ft' ? m * FT : m);
  const fromUnit = (v, st) => (st.unit === 'ft' ? v / FT : v);
  const mkItem = (type, x, y, extra = {}) => {
    const l = byType[type];
    return { id: App.uid(), type, label: l.label, x, y, w: l.w, d: l.d, rot: 0, h: l.h || 0, notes: '', ...extra };
  };

  let selId = null, zoom = 1, query = '';

  /* ---------- CSS ---------- */
  App.css(`
.pg-stage .st-layout{display:grid;grid-template-columns:230px minmax(0,1fr);gap:12px;align-items:start}
.pg-stage .st-pal{max-height:78vh;overflow:auto;border:1px solid var(--line,#2a3a3d);border-radius:8px;padding:8px}
.pg-stage .st-pal details{margin:2px 0}
.pg-stage .st-pal summary{cursor:pointer;font-weight:600;padding:3px 0}
.pg-stage .st-pal button.lib{display:flex;align-items:center;gap:6px;width:100%;text-align:left;margin:2px 0;padding:3px 6px}
.pg-stage .st-pal .ico{flex:none;width:26px;height:26px;color:#16b8c4}
.pg-stage .st-pal .ico svg{width:26px;height:26px;display:block}
.pg-stage .st-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:end;margin-bottom:8px}
.pg-stage .st-bar .field{width:90px}
.pg-stage .st-plan{overflow:auto;border:1px solid var(--line,#2a3a3d);border-radius:8px;background:#0d1315;max-height:75vh}
.pg-stage .st-plan svg{display:block;margin:0 auto;user-select:none;-webkit-user-select:none}
.pg-stage .st-low{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;margin-top:12px}
.pg-stage .st-list{max-height:260px;overflow:auto}
.pg-stage .st-row{display:flex;gap:6px;align-items:center;padding:2px 0}
.pg-stage .st-row .pick{flex:1;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pg-stage .st-row.sel .pick{outline:2px solid #ffd166}
.pg-stage .st-btns{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
@media (max-width:1100px){.pg-stage .st-layout,.pg-stage .st-low{grid-template-columns:1fr}}
`);

  /* ---------- page ---------- */
  App.page({
    id: 'stage', title: 'Stage Plot', order: 40, key: 'stage', printTitle: 'Stage Plot',
    defaults: () => ({ w: 10, d: 8, unit: 'm', items: [], notes: '' }),
    festival() {
      const I = (type, x, y, extra) => mkItem(type, x, y, extra);
      return {
        w: 14, d: 10, unit: 'm', notes: 'Drum, keys and percussion risers to be carpeted and skirted. Sidefills on stands at downstage corners.',
        items: [
          I('led-wall', 7, .2, { w: 10, label: 'LED wall' }),
          I('riser-3x3', 7, 2.2, { w: 3, d: 2.5, h: 40, label: 'Drum riser' }), I('kit', 7, 2.2, { label: 'Drum kit' }),
          I('riser-2x2', 11.8, 2.5, { w: 2.4, d: 2, h: 40, label: 'Keys riser' }), I('keys-88', 11.8, 2.6, { label: 'Keys' }),
          I('riser-2x3', 2, 2.5, { w: 3, d: 2.5, h: 20, label: 'Percussion riser' }), I('congas', 1.4, 2.5, { label: 'Congas' }), I('perc-table', 2.8, 2.6, { w: 1.2, label: 'Perc table' }),
          I('mic-vocal', 7, 6.8, { label: 'Lead vocal' }),
          I('gtr-pos', 4.5, 5, { label: 'Guitar 1' }), I('amp-212', 4.3, 3, { label: 'Gtr 1 amp' }),
          I('gtr-pos', 9.5, 5, { label: 'Guitar 2' }), I('amp-212', 9.7, 3, { label: 'Gtr 2 amp' }),
          I('bass-pos', 11.5, 5.5, { label: 'Bass' }), I('bass-810', 12.8, 4.6, { label: 'Bass rig' }),
          I('wedge', 7, 8.3, { label: 'Wedge LV' }), I('wedge', 4.5, 7.3, { label: 'Wedge G1' }), I('wedge', 9.5, 7.3, { label: 'Wedge G2' }), I('wedge', 11.5, 7.3, { label: 'Wedge Bass' }),
          I('sidefill', .6, 6, { label: 'Sidefill SR' }), I('sidefill', 13.4, 6, { label: 'Sidefill SL' }),
          I('drumfill', 7, 4.3, { label: 'Drum fill' }),
          I('iem-rack', 12.8, 1, { label: 'IEM rack' }), I('playback-rack', 1.2, 1, { label: 'Playback rack' }),
          I('tower', .5, .5, { label: 'Truss tower SR' }), I('tower', 13.5, .5, { label: 'Truss tower SL' }),
        ],
      };
    },

    render(el, gig) {
      const st = gig.stage;
      st.items ||= []; st.unit ||= 'm'; st.w = num(st.w, 10); st.d = num(st.d, 8); st.notes ??= '';
      const sel = () => st.items.find((i) => i.id === selId);
      const changed = () => App.save();

      /* plan */
      const svg = App.svg('svg', { xmlns: 'http://www.w3.org/2000/svg', role: 'img', 'aria-label': 'Stage plan', preserveAspectRatio: 'xMidYMid meet' });
      const live = h('div', { class: 'sr', 'aria-live': 'polite' });
      const planBox = h('div', { class: 'st-plan', tabindex: '0', role: 'group', 'aria-label': 'Stage plan — arrow keys move the selected item, R rotates, Delete removes' }, svg, live);
      const say = (t) => { live.textContent = t; };
      function drawPlan() {
        const vb = viewBox(st);
        svg.setAttribute('viewBox', vb.join(' '));
        svg.setAttribute('style', `width:min(${zoom * 100}%, ${E(zoom * 70 * vb[2] / vb[3])}vh);height:auto`);
        svg.innerHTML = planInner(st, { sel: selId });
      }
      const toLocal = (e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
      let drag = null;
      svg.addEventListener('pointerdown', (e) => {
        const g = e.target.closest('[data-id]');
        const id = g?.getAttribute('data-id');
        if (id !== selId) { selId = id || null; drawInsp(); drawList(); }
        const it = sel();
        planBox.focus({ preventScroll: true });
        if (it) { const p = toLocal(e); drag = { it, dx: it.x - p.x, dy: it.y - p.y }; svg.setPointerCapture(e.pointerId); }
        drawPlan();
      });
      svg.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const p = toLocal(e), sn = (v) => (e.altKey ? r2(v) : Math.round(v / .25) * .25);
        drag.it.x = Math.max(-1, Math.min(st.w + 1, sn(p.x + drag.dx)));
        drag.it.y = Math.max(-1, Math.min(st.d + 1, sn(p.y + drag.dy)));
        svg.querySelector(`[data-id="${drag.it.id}"]`)?.setAttribute('transform', `translate(${E(drag.it.x)} ${E(drag.it.y)})`);
      });
      const endDrag = () => { if (drag) { drag = null; changed(); } };
      svg.addEventListener('pointerup', endDrag);
      svg.addEventListener('pointercancel', endDrag);

      /* actions */
      const add = (type) => { const it = mkItem(type, st.w / 2, st.d / 2); st.items.push(it); selId = it.id; changed(); drawAll(); };
      const del = (it) => { st.items.splice(st.items.indexOf(it), 1); if (selId === it.id) selId = null; changed(); drawAll(); };
      const rotate = (it, deg) => { it.rot = (((Math.round(+it.rot || 0) + deg) % 360) + 360) % 360; changed(); drawPlan(); drawInsp(); };

      /* toolbar */
      const dimInput = (key, label) => h('label', { class: 'field' }, h('span', { class: 'lbl' }, `${label} (${unitSuffix(st)})`),
        h('input', { type: 'number', min: 1, step: .5, value: toUnit(st[key], st), 'aria-label': label, oninput: (e) => {
          const v = fromUnit(+e.target.value, st); if (!(v >= 1 && v <= 100)) return; st[key] = r2(v); changed(); drawPlan();
        } }));
      const presets = [['Club', 6, 4], ['Theatre', 10, 8], ['Festival', 14, 10], ['Main stage', 18, 12], ['Arena', 20, 14]];
      const bar = h('div', { class: 'st-bar' }, dimInput('w', 'Width'), dimInput('d', 'Depth'),
        App.field(st, 'unit', { label: 'Unit', type: 'select', options: ['m', 'ft'], noBlank: true, onChange: () => App.rerender() }),
        presets.map(([n, w, d]) => h('button', { title: `${w} × ${d} m`, onclick: () => { st.w = w; st.d = d; changed(); App.rerender(); } }, `${n} ${w}×${d}`)),
        h('span', { class: 'st-btns' },
          h('button', { onclick: () => { zoom = 1; drawPlan(); } }, 'Fit'), h('button', { 'aria-label': 'Zoom in', onclick: () => { zoom = Math.min(4, zoom * 1.25); drawPlan(); } }, '+'),
          h('button', { 'aria-label': 'Zoom out', onclick: () => { zoom = Math.max(.4, zoom / 1.25); drawPlan(); } }, '−')));

      /* palette */
      const pal = h('div', { class: 'st-pal' });
      const search = h('input', { type: 'search', placeholder: 'Search library…', 'aria-label': 'Search library', value: query, oninput: (e) => { query = e.target.value; drawPal(); } });
      function drawPal() {
        const q = query.trim().toLowerCase();
        const groups = {};
        LIB.forEach((l) => { if (!q || (l.label + ' ' + l.cat + ' ' + l.type).toLowerCase().includes(q)) (groups[l.cat] ||= []).push(l); });
        pal.replaceChildren(...Object.entries(groups).map(([cat, ls]) => h('details', { open: !!q || cat === 'Drums' }, h('summary', {}, `${cat} (${ls.length})`),
          ls.map((l) => {
            const s = Math.max(l.w, l.d) * 1.15, ico = h('span', { class: 'ico' });
            ico.innerHTML = `<svg viewBox="${E(-s / 2)} ${E(-s / 2)} ${E(s)} ${E(s)}">${iconG(l.shape, l.w, l.d, s / 25)}</svg>`;
            return h('button', { class: 'lib', title: `Add ${l.label} (${l.w} × ${l.d} m)`, onclick: () => add(l.type) }, ico, h('span', {}, l.label));
          }))));
        if (!Object.keys(groups).length) pal.append(h('p', { class: 'muted' }, 'No matches.'));
      }

      /* inspector + list */
      const insp = h('div', {});
      function drawInsp() {
        const it = sel();
        if (!it) return insp.replaceChildren(h('p', { class: 'muted' }, 'Click an item on the plan to edit it. Arrow keys nudge 0.1 m, R rotates 15°, Delete removes. Hold Alt while dragging to disable snap.'));
        const upd = () => { drawPlan(); drawList(); };
        const slider = h('input', { type: 'range', min: 0, max: 359, step: 1, value: +it.rot || 0, 'aria-label': 'Rotation', oninput: (e) => { it.rot = +e.target.value; changed(); drawPlan(); out.textContent = `${it.rot}°`; } });
        const out = h('span', {}, `${Math.round(+it.rot || 0)}°`);
        insp.replaceChildren(
          App.grid(App.field(it, 'label', { label: 'Label', onChange: upd }), App.field(it, 'w', { label: 'Width (m)', type: 'number', step: .1, min: .05, onChange: upd }),
            App.field(it, 'd', { label: 'Depth (m)', type: 'number', step: .1, min: .05, onChange: upd })),
          h('div', { class: 'st-row' }, h('span', {}, 'Rotation'), slider, out),
          h('div', { class: 'st-btns' }, h('button', { onclick: () => rotate(it, -15) }, '−15°'), h('button', { onclick: () => rotate(it, 15) }, '+15°')),
          itemShape(it) === 'riser' ? h('div', {}, App.field(it, 'h', { label: 'Riser height (cm)', type: 'number', min: 0, step: 5, onChange: upd }),
            h('div', { class: 'st-btns' }, [20, 40, 60, 80, 100].map((v) => h('button', { onclick: () => { it.h = v; changed(); drawInsp(); } }, `${v} cm`)))) : null,
          App.field(it, 'notes', { label: 'Notes', type: 'textarea', rows: 2 }),
          h('div', { class: 'st-btns' },
            h('button', { onclick: () => { const c = { ...it, id: App.uid(), x: it.x + .5, y: it.y + .5 }; st.items.push(c); selId = c.id; changed(); drawAll(); } }, 'Duplicate'),
            h('button', { onclick: () => { st.items.push(st.items.splice(st.items.indexOf(it), 1)[0]); changed(); drawAll(); } }, 'Bring to front'),
            h('button', { class: 'danger', onclick: () => del(it) }, 'Delete')));
      }
      const list = h('div', { class: 'st-list' });
      function drawList() {
        list.replaceChildren(...(st.items.length ? st.items.map((it) => h('div', { class: 'st-row' + (it.id === selId ? ' sel' : '') },
          h('button', { class: 'pick', onclick: () => { selId = it.id; drawAll(); } }, it.label || it.type),
          h('button', { class: 'icon danger', 'aria-label': `Delete ${it.label}`, title: 'Delete', onclick: () => del(it) }, '✕'))) : [h('p', { class: 'muted' }, 'No items yet. Click a library item to add it.')]));
      }
      const drawAll = () => { drawPlan(); drawInsp(); drawList(); };

      /* keyboard: scoped to the focusable plan wrapper */
      planBox.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const it = sel(); if (!it) return;
        const nm = it.label || it.type;
        const mv = { ArrowLeft: [-.1, 0], ArrowRight: [.1, 0], ArrowUp: [0, -.1], ArrowDown: [0, .1] }[e.key];
        if (mv) { e.preventDefault(); it.x = r2(it.x + mv[0]); it.y = r2(it.y + mv[1]); changed(); drawPlan(); say(`${nm} moved to ${toUnit(it.x, st).toFixed(1)}, ${toUnit(it.y, st).toFixed(1)} ${unitSuffix(st)}`); }
        else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); del(it); say(`${nm} removed`); }
        else if (e.key === 'r' || e.key === 'R') { rotate(it, 15); say(`${nm} rotated to ${Math.round(it.rot)}°`); }
      });

      el.append(
        App.card('Stage', 'Set the stage size, then add items from the library and drag them into place. Coordinates are metres; upstage is at the top.', bar,
          h('div', { class: 'st-layout' }, h('div', {}, search, pal), h('div', {}, planBox))),
        h('div', { class: 'st-low' },
          App.card('Selected item', null, insp), App.card('Elements', null, list)),
        App.card('Stage notes', null, App.field(st, 'notes', { label: 'Notes', type: 'textarea', rows: 4 })));
      drawPal(); drawAll();
    },

    print(gig) {
      const st = gig.stage;
      if (!st || !(st.items || []).length) return '';
      const vb = viewBox(st);
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" style="width:100%;max-height:150mm;color:#000;background:#fff" role="img" aria-label="Stage plan">${planInner(st, { print: true })}</svg>`;
      const W = num(st.w, 10), D = num(st.d, 8);
      const cap = `Stage ${r2(W)} × ${r2(D)} m (${r2(W * FT)} × ${r2(D * FT)} ft). Upstage at top; audience at bottom.`;
      const rows = st.items.map((it, i) => {
        const [w, d] = itemDims(it), riser = itemShape(it) === 'riser';
        return `<tr><td>${i + 1}</td><td>${esc(it.label || it.type)}</td><td>${r2(w)} × ${r2(d)} m${riser && +it.h ? ` · ${esc(it.h)} cm high` : ''}</td><td>${esc(it.notes || '')}</td></tr>`;
      }).join('');
      return `<h3>Stage plot</h3>${svg}<p>${esc(cap)}</p>` +
        `<table class="p-table"><thead><tr><th>#</th><th>Item</th><th>Size</th><th>Notes</th></tr></thead><tbody>${rows}</tbody></table>` +
        (st.notes ? `<p><strong>Notes:</strong> ${esc(st.notes).replace(/\n/g, '<br>')}</p>` : '');
    },

    equipment(gig) {
      const counts = new Map();
      const bump = (item) => counts.set(item, (counts.get(item) || 0) + 1);
      const STRUCT = ['led-wall', 'imag', 'truss-straight', 'truss-box', 'tower'];
      for (const it of gig.stage?.items || []) {
        const l = byType[it.type]; if (!l) continue;
        if (l.shape === 'riser' && l.cat === 'Stage' && it.type !== 'catwalk') {
          const [w, d] = itemDims(it);
          bump(`${r2(w)} × ${r2(d)} m riser${+it.h ? ` · ${it.h} cm` : ''}`);
        } else if (['Stage', 'Scenic'].includes(l.cat) || STRUCT.includes(it.type)) bump(it.label || l.label);
      }
      return [...counts].map(([item, qty]) => ({ cat: 'Stage structures', item, qty, notes: '', provider: 'Local' }));
    },
  });
})();
