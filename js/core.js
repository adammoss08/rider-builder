'use strict';
// Core: API client store, router, login/account/users/share screens, UI helpers. See SPEC.md.
const App = (window.App = { pages: [], gig: null, PROVIDERS: ['Local', 'Venue', 'Performer'], GEAR: {} });
// Gear catalogue: js/gear/*.js each add rows {brand, model, kind, ...} to App.GEAR[<category>].
// App.gearList('mics', r => r.kind === 'Dynamic') -> sorted unique "Brand Model" strings for datalists.
// ApexAV's own gear (App.inventory) comes first in every list; the researched catalogue follows.
const gearLabel = (r) => `${r.brand || ''} ${r.model || ''}`.trim();
App.gearList = (cat, filter = () => true) => { // cat: one list key or an array of them
  const cats = [].concat(cat);
  const own = App.inventory().filter((r) => cats.includes(r.list) && filter(r)).map(gearLabel);
  const rest = cats.flatMap((c) => App.GEAR[c] || []).filter(filter).map(gearLabel).sort((a, b) => a.localeCompare(b));
  return [...new Set([...own, ...rest])].filter(Boolean);
};
App.gearFind = (label) => {
  for (const r of App.inventory()) if (gearLabel(r) === label) return r;
  for (const rows of Object.values(App.GEAR)) for (const r of rows) if (gearLabel(r) === label) return r;
  return null;
};
// Inventory comes from the server (GET /api/inventory) and is shared by all users; offline/unset it falls back to js/gear/apexav.js.
App.inventory = () => (App._inv ||= (App.APEX_GEAR || []).map((r) => ({ id: App.uid(), ...r })));
let invTimer = null;
App.saveInventory = () => {
  clearTimeout(invTimer);
  invTimer = setTimeout(() => api('PUT', '/api/inventory', { items: App.inventory() }).catch((e) => alert('Could not save the gear list: ' + e.message)), 500);
};
// Picker each inventory row feeds (value = App.GEAR list key).
App.GEAR_LISTS = [
  ['mics', 'Microphones'], ['dis', 'DI boxes'], ['wirelessMics', 'Wireless mics'], ['iems', 'In-ear monitors'], ['rf', 'RF / antennas'],
  ['consoles', 'Mixing consoles'], ['stageboxes', 'Stageboxes'], ['network', 'Audio network'], ['speakers', 'Speakers / monitors / amps'],
  ['drums', 'Drums'], ['guitar', 'Guitar'], ['bass', 'Bass'], ['keys', 'Keys'], ['instruments', 'Instruments'], ['percussion', 'Percussion'],
  ['playback', 'Playback / DJ'], ['support', 'Stands / cables / support'], ['lxConsoles', 'Lighting consoles'], ['fixtures', 'Lighting fixtures'],
  ['lxControl', 'Lighting control / rigging'], ['atmos', 'Haze / fog'], ['video', 'Video / LED'], ['sfx', 'Special effects'],
].map(([value, label]) => ({ value, label }));

/* ---------- DOM ---------- */
function build(ns, tag, attrs, kids) {
  const el = ns ? document.createElementNS(ns, tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'class' || k === 'style') el.setAttribute(k, v);
    else if (!ns && k in el && typeof v !== 'string' && k !== 'list') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  const add = (c) => {
    if (c == null || c === false) return;
    if (Array.isArray(c)) c.forEach(add);
    else el.append(c instanceof Node ? c : String(c));
  };
  add(kids);
  return el;
}
App.h = (tag, attrs, ...kids) => build(null, tag, attrs, kids);
App.svg = (tag, attrs, ...kids) => build('http://www.w3.org/2000/svg', tag, attrs, kids);
App.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
App.uid = () => Math.random().toString(36).slice(2, 10);
App.css = (str) => document.head.append(App.h('style', {}, str));
App.money = (cents) => (Number(cents || 0) / 100).toLocaleString('en-AU', { style: 'currency', currency: 'AUD' });
const h = App.h;

/* ---------- pages & router ---------- */
App.page = (def) => {
  App.pages.push(def);
  App.pages.sort((a, b) => a.order - b.order);
};
App.go = (pageId) => (location.hash = `#/${App.gig.id}/${pageId}`);
App.link = (pageId, text) => h('a', { href: `#/${App.gig?.id}/${pageId}` }, text);

/* ---------- API client ---------- */
let csrf = '';
async function api(method, path, body, o = {}) {
  const headers = { ...(o.headers || {}) };
  if (method !== 'GET') headers['X-CSRF-Token'] = csrf;
  let payload = body;
  if (!o.raw && body !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
  let r;
  try { r = await fetch(path, { method, headers, body: payload, credentials: 'same-origin', keepalive: !!o.keepalive }); }
  catch (e) { e.network = true; throw e; }
  const data = await r.json().catch(() => null);
  if (!r.ok) {
    if (r.status === 401 && path !== '/api/login') { showLogin(); }
    const err = new Error(data?.error || `Request failed (${r.status})`);
    err.status = r.status;
    throw err;
  }
  return data;
}
App.api = api;

/* ---------- gigs ---------- */
App.gigList = [];
App.list = () => App.gigList;
const refreshList = async () => { App.gigList = await api('GET', '/api/gigs'); };

// Saving: debounced PUT {data, version}. A 409 stops autosave for good (never overwrite someone else's edit).
let saveTimer = null, dirty = false, conflict = false, inflight = null, warned = false;
async function persist() {
  saveTimer = null;
  if (!dirty || conflict || !App.gig || App.access === 'viewer') return;
  if (inflight) { saveTimer = setTimeout(persist, 300); return; } // one PUT at a time: each needs the previous version
  const gig = App.gig;
  dirty = false;
  gig.updated = new Date().toISOString();
  inflight = api('PUT', `/api/gigs/${gig.id}`, { data: gig, version: App.gigVersion });
  try {
    App.gigVersion = (await inflight).version;
    if (!dirty) setStatus('Saved');
  } catch (e) {
    dirty = true;
    if (e.status === 409) {
      conflict = true;
      setStatus('Not saved — changed elsewhere', true);
      document.body.prepend(h('div', { class: 'banner', role: 'alert', id: 'conflict' },
        h('span', {}, 'This gig was changed by someone else (or in another tab). Your latest edits were not saved, and autosave is paused so nothing is overwritten.'),
        h('button', { class: 'primary', onclick: () => location.reload() }, 'Reload')));
    } else if (e.status === 401) setStatus('Not saved — signed out', true);
    else {
      setStatus('Not saved — retrying', true);
      if (!warned) { warned = true; alert('Could not save: ' + e.message + '\n\nThe app will retry on your next change.'); }
      saveTimer = setTimeout(persist, 10000);
    }
  } finally { inflight = null; }
}
App.save = () => {
  if (!App.gig || App.access === 'viewer' || conflict) return;
  dirty = true;
  setStatus('Saving…');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(persist, 400);
};
async function flush() {
  clearTimeout(saveTimer);
  if (dirty) await persist();
  if (inflight) await inflight.catch(() => {});
}
window.addEventListener('beforeunload', () => {
  if (!dirty || conflict || !App.gig || App.access === 'viewer') return;
  api('PUT', `/api/gigs/${App.gig.id}`, { data: App.gig, version: App.gigVersion }, { keepalive: true }).catch(() => {});
});

// Fill any slice a page owns but the gig lacks (new gigs, and old gigs after a page gains a slice).
function fillSlices(gig, template) {
  for (const p of App.pages) {
    if (!p.key || gig[p.key]) continue;
    gig[p.key] = template === 'festival' && p.festival ? p.festival() : p.defaults ? p.defaults() : {};
  }
  gig.done ||= {};
  return gig;
}
App.newGig = async (template = 'blank') => {
  const gig = fillSlices({ id: App.uid(), created: new Date().toISOString(), template, done: {} }, template);
  return api('POST', '/api/gigs', { data: gig }); // {id, version, data}
};
App.deleteGig = (id) => api('DELETE', `/api/gigs/${id}`);
App.duplicate = (id) => api('POST', `/api/gigs/${id}/duplicate`); // {id}

/* ---------- files (stored on the server; the session cookie authenticates <img>/<a> too) ---------- */
App.files = {
  put: async (blob) => (await api('POST', `/api/files?gig=${encodeURIComponent(App.gig.id)}`, blob, { raw: true, headers: {
    'Content-Type': blob.type || 'application/octet-stream', 'X-Filename': encodeURIComponent(blob.name || 'file') } })).id,
  // ids come from gig data other people can edit: only well-formed ids may reach a URL (no "../gigs/x")
  get: async (id) => { if (!FILE_ID.test(id)) return undefined; const r = await fetch(`/api/files/${id}`, { credentials: 'same-origin' }); return r.ok ? r.blob() : undefined; },
  url: async (id) => (FILE_ID.test(id || '') ? `/api/files/${id}` : null),
  del: (id) => (FILE_ID.test(id || '') ? api('DELETE', `/api/files/${id}`).catch(() => {}) : Promise.resolve()), // already gone is fine
};
const FILE_ID = /^[a-z0-9]{6,32}$/;
App.logoSrc = async (gig) => (await App.files.url(gig.info?.logoFileId)) || 'assets/apexav-logo.png';

App.upload = ({ label = 'Upload file', accept = '', maxMB = 8, onFile }) => {
  const input = h('input', { type: 'file', accept, hidden: true, onchange: () => take(input.files[0]) });
  async function take(file) {
    if (!file) return;
    if (file.size > maxMB * 1024 * 1024) return alert(`${file.name} is larger than ${maxMB} MB.`);
    try {
      const id = await App.files.put(file);
      onFile(id, file);
    } catch (e) {
      alert('Could not store the file: ' + e.message);
    }
    input.value = '';
  }
  const zone = h('button', {
    type: 'button', class: 'drop',
    onclick: () => input.click(),
    ondragover: (e) => { e.preventDefault(); zone.classList.add('over'); },
    ondragleave: () => zone.classList.remove('over'),
    ondrop: (e) => { e.preventDefault(); zone.classList.remove('over'); take(e.dataTransfer.files[0]); },
  }, h('strong', {}, label), h('span', { class: 'muted' }, ` — click or drop a file (max ${maxMB} MB)`));
  return h('div', { class: 'drop-wrap' }, zone, input);
};


/* ---------- backup: the server builds the file (uploads inlined) ---------- */
App.download = (blob, filename) => {
  const a = h('a', { href: URL.createObjectURL(blob), download: filename });
  document.body.append(a); a.click(); a.remove();
};
App.exportGig = async (id) => {
  await flush();
  const data = await api('GET', `/api/gigs/${id}/export`);
  App.download(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }), `${(data.gig?.info?.project || 'gig').replace(/[^\w-]+/g, '_')}.rider.json`);
};
App.importGig = async (file) => {
  const data = JSON.parse(await file.text());
  if (data.format !== 'rider-builder' || !data.gig || typeof data.gig !== 'object') throw new Error('Not a Rider Builder backup file.');
  return api('POST', '/api/import', data); // {id}
};

/* ---------- form helpers ---------- */
let dlCount = 0;
const dlIds = new WeakMap();
function control(obj, key, o = {}) {
  const type = o.type || 'text';
  const set = (v) => { obj[key] = v; App.save(); o.onChange?.(v); };
  const ph = o.placeholder || null;
  const aria = o.aria || o.label || key;
  if (type === 'checkbox') return h('input', { type: 'checkbox', checked: !!obj[key], 'aria-label': aria, onchange: (e) => set(e.target.checked) });
  if (type === 'textarea') return h('textarea', { rows: o.rows || 3, placeholder: ph, 'aria-label': aria, oninput: (e) => set(e.target.value) }, obj[key] ?? '');
  if (type === 'select' || type === 'provider') {
    const opts = type === 'provider' ? App.PROVIDERS : o.options || [];
    if (type === 'provider' && obj[key] == null) obj[key] = 'Local';
    const val = obj[key] ?? '';
    return h('select', { 'aria-label': aria, onchange: (e) => set(e.target.value) },
      type === 'select' && !o.noBlank ? h('option', { value: '' }, '—') : null,
      opts.map((x) => {
        const v = typeof x === 'object' ? x.value : x;
        return h('option', { value: v, selected: String(v) === String(val) }, typeof x === 'object' ? x.label : x);
      }));
  }
  let listId = null, dl = null;
  if (o.list?.length) {
    // one shared <datalist> per list array, so a 500-item catalogue isn't copied into every table cell
    listId = dlIds.get(o.list);
    if (!listId || !document.getElementById(listId)) {
      listId = 'dl' + ++dlCount;
      dlIds.set(o.list, listId);
      document.body.append(h('datalist', { id: listId }, o.list.map((v) => h('option', { value: v }))));
    }
  }
  const inp = h('input', {
    type, value: obj[key] ?? '', placeholder: ph, list: listId, 'aria-label': aria, step: o.step ?? null, min: o.min ?? null,
    oninput: (e) => set(type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value),
  });
  return dl ? h('span', { class: 'combo' }, inp, dl) : inp;
}
App.control = control;
App.field = (obj, key, o = {}) => {
  if (o.type === 'checkbox') return App.toggle(obj, key, o.label, o.onChange);
  return h('label', { class: 'field' + (o.wide || o.type === 'textarea' ? ' wide' : '') },
    h('span', { class: 'lbl' }, o.label || key), control(obj, key, { ...o, aria: o.label }), o.hint ? h('small', { class: 'muted' }, o.hint) : null);
};
App.toggle = (obj, key, label, onChange) => h('label', { class: 'toggle' },
  h('input', { type: 'checkbox', role: 'switch', checked: !!obj[key], onchange: (e) => { obj[key] = e.target.checked; App.save(); onChange?.(e.target.checked); } }),
  h('span', { class: 'sw', 'aria-hidden': 'true' }), h('span', {}, label));
App.grid = (...kids) => h('div', { class: 'grid' }, kids);
App.card = (title, desc, ...kids) => h('section', { class: 'card' }, title ? h('h2', {}, title) : null, desc ? h('p', { class: 'muted desc' }, desc) : null, kids);

App.table = (rows, cols, opts = {}) => {
  const wrap = h('div', { class: 'tbl-wrap' });
  const reorder = opts.reorder !== false;
  let dragId = null, dragFrom = -1;
  const changed = () => { App.save(); opts.onChange?.(); };
  const live = h('div', { class: 'sr', 'aria-live': 'polite' });
  const NAME_KEYS = ['name', 'item', 'role', 'desc', 'dest', 'title', 'model', 'system'];
  const rowName = (row) => [...NAME_KEYS.map((k) => row[k]), ...cols.map((c) => row[c.key])].find((v) => typeof v === 'string' && v.trim()) || 'Row';
  // move a row and keep keyboard focus on its handle (the redraw would otherwise drop focus to <body>)
  const move = (row, to) => {
    const from = rows.indexOf(row);
    if (from < 0 || to < 0 || to >= rows.length || to === from) return;
    rows.splice(from, 1);
    rows.splice(to, 0, row);
    changed(); draw();
    wrap.querySelector(`tr[data-id="${row.id}"] .grip button`)?.focus();
    live.textContent = `${rowName(row)} moved to ${to + 1} of ${rows.length}`;
  };
  function draw() {
    const head = h('tr', {}, reorder ? h('th', { class: 'grip-col' }, h('span', { class: 'sr' }, 'Reorder')) : null,
      cols.map((c) => h('th', { style: c.width ? `width:${c.width}` : null }, c.label)), h('th', { class: 'del-col' }, h('span', { class: 'sr' }, 'Delete')));
    const body = h('tbody', {});
    let lastGroup;
    rows.forEach((row) => cols.forEach((c) => { if (c.type === 'provider') row[c.key] ??= 'Local'; }));
    rows.forEach((row) => {
      if (opts.groupBy && (row[opts.groupBy] || '') !== lastGroup) {
        lastGroup = row[opts.groupBy] || '';
        body.append(h('tr', { class: 'grp' }, h('td', { colspan: cols.length + 2 }, lastGroup || 'Ungrouped')));
      }
      const tr = h('tr', {
        'data-id': row.id,
        ondragover: (e) => {
          if (!dragId) return;
          e.preventDefault();
          // the marker shows where the row lands: above when moving up, below when moving down
          tr.classList.add(rows.indexOf(row) > dragFrom ? 'drop-after' : 'drop-before');
        },
        ondragleave: () => tr.classList.remove('drop-before', 'drop-after'),
        ondrop: (e) => {
          e.preventDefault();
          const moved = rows.find((r) => r.id === dragId);
          if (moved) move(moved, rows.indexOf(row));
        },
      },
      reorder ? h('td', {
        class: 'grip', draggable: 'true',
        ondragstart: (e) => { dragId = row.id; dragFrom = rows.indexOf(row); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', row.id); },
        ondragend: () => (dragId = null),
      }, h('button', {
        type: 'button', class: 'icon', title: 'Drag, or use the arrow keys, to reorder',
        'aria-label': `Move ${rowName(row)}, row ${rows.indexOf(row) + 1} of ${rows.length}. Arrow keys move it.`,
        onkeydown: (e) => {
          const i = rows.indexOf(row);
          const to = { ArrowUp: i - 1, ArrowDown: i + 1, Home: 0, End: rows.length - 1 }[e.key];
          if (to === undefined) return;
          e.preventDefault();
          move(row, to);
        },
      }, '⠿')) : null,
      cols.map((c) => h('td', {}, c.render ? c.render(row, draw) : control(row, c.key, { ...c, aria: c.label, onChange: (v) => opts.onCell?.(row, c.key, v) }))),
      h('td', {}, h('button', { type: 'button', class: 'icon danger', title: 'Delete row', 'aria-label': `Delete ${rowName(row)}`, onclick: () => {
        const i = rows.indexOf(row);
        rows.splice(i, 1); changed(); draw();
        // keep focus nearby: the next row's delete button, else the Add button
        (wrap.querySelectorAll('tbody .danger')[i] || wrap.querySelectorAll('tbody .danger')[i - 1] || wrap.querySelector('.tbl-actions button'))?.focus();
        live.textContent = `${rowName(row)} deleted`;
      } }, '✕')));
      body.append(tr);
    });
    wrap.replaceChildren(...[
      h('div', { class: 'tbl-scroll' }, h('table', { class: 'tbl' }, h('thead', {}, head), body)),
      rows.length ? null : h('p', { class: 'muted empty' }, opts.empty || 'Nothing here yet.'),
      h('div', { class: 'tbl-actions' },
        h('button', { onclick: () => {
          const row = { id: App.uid(), ...(opts.newRow ? opts.newRow() : {}) };
          rows.push(row); changed(); draw();
          wrap.querySelector(`tr[data-id="${row.id}"] input, tr[data-id="${row.id}"] select`)?.focus();
        } }, '+ ' + (opts.addLabel || 'Add row')),
        opts.extraButtons || null), live].filter(Boolean));
  }
  wrap.refresh = draw;
  draw();
  return wrap;
};

App.tabs = (items, memoryKey) => {
  const mem = 'tab.' + (memoryKey || items.map((i) => i.id).join());
  let active = sessionStorage.getItem(mem);
  if (!items.some((i) => i.id === active)) active = items[0].id;
  const pre = 'tb' + App.uid();
  const panel = h('div', { class: 'tab-panel', role: 'tabpanel', id: pre + '-panel', tabindex: 0 });
  const strip = h('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Sections' });
  function show(id, focus) {
    active = id;
    sessionStorage.setItem(mem, id);
    // roving tabindex: the tab strip is one Tab stop, arrow keys move between tabs
    strip.querySelectorAll('[role=tab]').forEach((b) => {
      const on = b.dataset.id === id;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      if (on) { panel.setAttribute('aria-labelledby', b.id); if (focus) { b.focus(); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } }
    });
    panel.replaceChildren();
    items.find((i) => i.id === id).render(panel);
  }
  strip.addEventListener('keydown', (e) => {
    const i = items.findIndex((t) => t.id === active);
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: items.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    show(items[(to + items.length) % items.length].id, true);
  });
  items.forEach((i) => strip.append(h('button', { type: 'button', role: 'tab', id: `${pre}-${i.id}`, 'aria-controls': pre + '-panel', 'data-id': i.id, onclick: () => show(i.id) }, i.label)));
  const el = h('div', {}, strip, panel);
  show(active);
  return el;
};

/* ---------- shell ---------- */
let statusEl;
// The status line is silent for routine "Saving…/Saved"; only errors are announced.
function setStatus(t, error) {
  if (!statusEl) return;
  statusEl.textContent = t;
  statusEl.classList.toggle('error', !!error);
  if (error) statusEl.setAttribute('role', 'alert'); else statusEl.removeAttribute('role');
}
const isAdmin = () => App.user?.role === 'admin';
const errMsg = (e) => alert(e.message);

// Native <dialog>: Esc closes it, focus goes back to the button that opened it.
function modal(title, opener, ...content) {
  const id = 'dlg' + App.uid();
  const d = h('dialog', { class: 'modal', 'aria-labelledby': id },
    h('h2', { id }, title), content, h('div', { class: 'row end' }, h('button', { type: 'button', onclick: () => d.close() }, 'Close')));
  d.addEventListener('close', () => { d.remove(); opener?.focus(); });
  document.body.append(d);
  d.showModal();
  return d;
}
const lf = (label, input) => {
  if (!input.hasAttribute('aria-label')) input.setAttribute('aria-label', label); // explicit name: the wrapping label wasn't exposed
  return h('label', { class: 'field' }, h('span', { class: 'lbl' }, label), input);
};
const ROLES = ['admin', 'editor', 'viewer'];
const roleSel = (value, roles, onchange, label) => h('select', { 'aria-label': label, onchange: (e) => onchange(e.target.value) },
  roles.map((r) => h('option', { value: r, selected: r === value }, r)));

function showLogin(msg) {
  App.user = null; csrf = '';
  const err = h('p', { class: 'error', role: 'alert' }, msg || '');
  const email = h('input', { type: 'email', id: 'login-email', autocomplete: 'username', required: true });
  const pass = h('input', { type: 'password', id: 'login-pass', autocomplete: 'current-password', required: true });
  const form = h('form', { class: 'card login', onsubmit: async (e) => {
    e.preventDefault();
    err.textContent = '';
    try {
      const r = await api('POST', '/api/login', { email: email.value.trim(), password: pass.value });
      if (App.user?.id !== r.user.id) { App.gig = null; dirty = false; conflict = false; }
      App.user = r.user; csrf = r.csrf;
      await boot();
    } catch (x) { err.textContent = x.message; pass.value = ''; }
  } },
  h('h1', {}, 'Sign in'), h('p', { class: 'muted desc' }, 'Rider Builder'),
  h('label', { for: 'login-email', class: 'lbl' }, 'Email'), email,
  h('label', { for: 'login-pass', class: 'lbl' }, 'Password'), pass,
  err, h('button', { class: 'primary', type: 'submit' }, 'Sign in'));
  document.getElementById('app').replaceChildren(h('div', { class: 'login-wrap' }, h('img', { src: 'assets/apexav-logo.png', alt: 'ApexAV', class: 'home-logo' }), form));
  email.focus();
}

function accountDialog(opener) {
  const cur = h('input', { type: 'password', autocomplete: 'current-password', required: true });
  const nxt = h('input', { type: 'password', autocomplete: 'new-password', minlength: 10, required: true });
  const cnf = h('input', { type: 'password', autocomplete: 'new-password', minlength: 10, required: true });
  const msg = h('p', { role: 'status' });
  modal('Account', opener, h('p', { class: 'muted' }, `${App.user.name || ''} ${App.user.email} (${App.user.role})`.trim()),
    h('form', { onsubmit: async (e) => {
      e.preventDefault();
      msg.className = 'error';
      if (nxt.value.length < 10) return (msg.textContent = 'New password must be at least 10 characters.');
      if (nxt.value !== cnf.value) return (msg.textContent = 'The new passwords do not match.');
      try {
        await api('POST', '/api/me/password', { current: cur.value, next: nxt.value });
        msg.className = 'ok'; msg.textContent = 'Password changed.';
        e.target.reset();
      } catch (x) { msg.textContent = x.message; }
    } }, h('h3', {}, 'Change password'), lf('Current password', cur), lf('New password (10+ characters)', nxt), lf('Confirm new password', cnf),
    msg, h('button', { class: 'primary', type: 'submit' }, 'Change password')));
}

async function logout() {
  await flush();
  await api('POST', '/api/logout').catch(() => {});
  App.gig = null; App.access = null; App._inv = null; App.gigList = []; dirty = false;
  history.replaceState(null, '', '#/');
  showLogin();
}
const userBar = () => {
  const acct = h('button', { onclick: () => accountDialog(acct) }, 'Account');
  return h('div', { class: 'userbar' }, h('span', { class: 'muted who', title: App.user.role }, App.user.email), acct, h('button', { onclick: logout }, 'Log out'));
};

function shareDialog(g, opener) {
  const list = h('div', {});
  const email = h('input', { type: 'email', required: true, autocomplete: 'off' });
  const role = roleSel('editor', ['editor', 'viewer'], () => {}, 'Access for new person');
  const share = (addr, r) => api('POST', `/api/gigs/${g.id}/shares`, { email: addr, role: r });
  async function draw() {
    try {
      const rows = await api('GET', `/api/gigs/${g.id}/shares`);
      list.replaceChildren(rows.length ? h('table', { class: 'tbl' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Person'), h('th', {}, 'Access'), h('th', {}, h('span', { class: 'sr' }, 'Remove')))),
        h('tbody', {}, rows.map((s) => h('tr', {}, h('td', {}, s.name ? `${s.name} (${s.email})` : s.email),
          h('td', {}, roleSel(s.role, ['editor', 'viewer'], (v) => share(s.email, v).catch((x) => { errMsg(x); draw(); }), `Access for ${s.email}`)),
          h('td', {}, h('button', { class: 'danger', 'aria-label': `Remove ${s.email}`, onclick: async () => { try { await api('DELETE', `/api/gigs/${g.id}/shares/${s.userId}`); } catch (x) { errMsg(x); } draw(); } }, 'Remove')))))) :
        h('p', { class: 'muted' }, 'Not shared with anyone yet.'));
    } catch (x) { list.replaceChildren(h('p', { class: 'error' }, x.message)); }
  }
  const msg = h('p', { class: 'error', role: 'alert' });
  modal(`Share “${g.name}”`, opener, list, h('form', { class: 'row', onsubmit: async (e) => {
    e.preventDefault(); msg.textContent = '';
    try { await share(email.value.trim(), role.value); email.value = ''; draw(); } catch (x) { msg.textContent = x.message; }
  } }, lf('Email of an existing user', email), lf('Access', role), h('button', { class: 'primary', type: 'submit' }, 'Share')), msg);
  draw();
}

function usersCard() {
  const box = h('div', {});
  async function draw() {
    let users;
    try { users = await api('GET', '/api/users'); } catch (x) { return box.replaceChildren(h('p', { class: 'error' }, x.message)); }
    const patch = (u, body) => api('PATCH', `/api/users/${u.id}`, body).catch((x) => { errMsg(x); draw(); });
    const f = { email: h('input', { type: 'email', required: true, autocomplete: 'off' }), name: h('input', { type: 'text', autocomplete: 'off' }),
      pass: h('input', { type: 'password', minlength: 10, required: true, autocomplete: 'new-password' }) };
    const role = roleSel('editor', ROLES, () => {}, 'Role for new user');
    box.replaceChildren(
      h('div', { class: 'tbl-scroll' }, h('table', { class: 'tbl' },
        h('thead', {}, h('tr', {}, ['Email', 'Name', 'Role', 'Created'].map((t) => h('th', {}, t)), h('th', {}, h('span', { class: 'sr' }, 'Actions')))),
        h('tbody', {}, users.map((u) => h('tr', {}, h('td', {}, u.email), h('td', {}, u.name),
          h('td', {}, roleSel(u.role, ROLES, (v) => patch(u, { role: v }), `Role for ${u.email}`)),
          h('td', {}, u.created ? new Date(u.created).toLocaleDateString('en-AU') : ''),
          h('td', { class: 'actions' },
            h('button', { 'aria-label': `Reset password for ${u.email}`, onclick: async () => {
              const p = prompt(`New password for ${u.email} (10+ characters):`);
              if (!p) return;
              if (p.length < 10) return alert('Password must be at least 10 characters.');
              await patch(u, { password: p }); alert('Password changed.');
            } }, 'Reset password'),
            u.id === App.user.id ? null : h('button', { class: 'danger', 'aria-label': `Delete ${u.email}`, onclick: async () => {
              if (!confirm(`Delete ${u.email}? Their gigs will move to you.`)) return;
              try { await api('DELETE', `/api/users/${u.id}`); } catch (x) { errMsg(x); }
              draw();
            } }, 'Delete'))))))),
      h('form', { class: 'row', onsubmit: async (e) => {
        e.preventDefault();
        try { await api('POST', '/api/users', { email: f.email.value.trim(), name: f.name.value.trim(), role: role.value, password: f.pass.value }); draw(); }
        catch (x) { errMsg(x); }
      } }, lf('Email', f.email), lf('Name', f.name), lf('Role', role), lf('Temporary password', f.pass), h('button', { class: 'primary', type: 'submit' }, 'Add user')));
  }
  draw();
  return App.card('Users', 'Add people and set what they can do. Admins manage users and see every gig; editors create and edit gigs; viewers can read, print and export only.', box);
}

function renderHome() {
  App.gig = null;
  document.title = 'Rider Builder';
  const list = App.list();
  const canCreate = App.user.role !== 'viewer';
  const fileIn = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => {
    try { const g = await App.importGig(fileIn.files[0]); location.hash = `#/${g.id}/overview`; }
    catch (e) { alert('Import failed: ' + e.message); }
    fileIn.value = '';
  } });
  const tplSel = h('select', { 'aria-label': 'Template' }, h('option', { value: 'festival' }, 'Festival headliner'), h('option', { value: 'blank' }, 'Blank'));
  const makeBtn = h('button', { class: 'primary', onclick: async () => {
    makeBtn.disabled = true;
    try { const g = await App.newGig(tplSel.value); location.hash = `#/${g.id}/overview`; } catch (e) { errMsg(e); makeBtn.disabled = false; }
  } }, 'Create gig');
  const owns = (g) => g.access === 'owner' || g.access === 'admin';
  return h('div', { class: 'home' },
    h('header', { class: 'home-head' }, h('img', { src: 'assets/apexav-logo.png', alt: 'ApexAV', class: 'home-logo' }),
      h('div', {}, h('h1', {}, 'Rider Builder'), h('p', { class: 'muted' }, 'Technical riders, stage plots and invoices.')), userBar()),
    canCreate ? h('section', { class: 'card' }, h('h2', {}, 'New gig'),
      h('div', { class: 'row' }, h('label', { class: 'field' }, h('span', { class: 'lbl' }, 'Start from'), tplSel), makeBtn,
        h('button', { onclick: () => fileIn.click() }, 'Import backup…'), fileIn)) : null,
    h('section', { class: 'card' }, h('h2', {}, `Gigs (${list.length})`),
      list.length ? h('div', { class: 'tbl-scroll' }, h('table', { class: 'tbl gig-list' },
        h('thead', {}, h('tr', {}, ['Gig', 'Artist', 'Date', 'Owner', 'Your access', 'Last edited'].map((t) => h('th', {}, t)), h('th', {}, h('span', { class: 'sr' }, 'Actions')))),
        h('tbody', {}, list.map((g) => {
          const share = h('button', { onclick: () => shareDialog(g, share) }, 'Share');
          return h('tr', {},
            h('td', {}, h('a', { href: `#/${g.id}/overview` }, g.name || 'Untitled gig')), h('td', {}, g.artist), h('td', {}, g.date),
            h('td', {}, g.owner?.name || g.owner?.email || ''), h('td', {}, g.access),
            h('td', {}, g.updated ? new Date(g.updated).toLocaleString('en-AU') : ''),
            h('td', { class: 'actions' },
              h('a', { class: 'btn', href: `#/${g.id}/overview` }, 'Open'),
              h('button', { onclick: () => App.exportGig(g.id).catch(errMsg) }, 'Backup'),
              canCreate ? h('button', { onclick: async () => { try { await App.duplicate(g.id); route(); } catch (e) { errMsg(e); } } }, 'Duplicate') : null,
              owns(g) ? share : null,
              owns(g) ? h('button', { class: 'danger', onclick: async () => {
                if (!confirm(`Delete “${g.name}” and its uploaded files? This cannot be undone.`)) return;
                try { await App.deleteGig(g.id); route(); } catch (e) { errMsg(e); }
              } }, 'Delete') : null));
        })))) : h('p', { class: 'muted' }, canCreate ? 'No gigs yet. Create one above.' : 'Nothing has been shared with you yet.')),
    isAdmin() ? usersCard() : null,
    isAdmin() ? h('section', { class: 'card' }, h('h2', {}, 'ApexAV gear'),
      h('p', { class: 'muted desc' }, 'Your own gear is listed first in every picker for everyone; the wider catalogue follows. Add, edit or remove items here. Ticking +48V makes a mic or DI switch phantom power on when picked.'),
      App.table(App.inventory(), [
        { key: 'list', label: 'Shows in', type: 'select', options: App.GEAR_LISTS, noBlank: true },
        { key: 'brand', label: 'Brand' },
        { key: 'model', label: 'Model' },
        { key: 'kind', label: 'Type' },
        { key: 'phantom', label: '+48V', type: 'checkbox' },
      ], { addLabel: 'Add gear', newRow: () => ({ list: 'mics', brand: '', model: '', kind: '', phantom: false }), onChange: App.saveInventory, onCell: App.saveInventory, empty: 'No gear yet.' })) : null);
}

function renderGig(pageId) {
  const gig = App.gig;
  const viewer = App.access === 'viewer';
  const page = App.pages.find((p) => p.id === pageId) || App.pages[0];
  document.title = `${page.title} — ${gig.info?.project || 'Untitled gig'}`;
  statusEl = h('span', { class: 'status muted' }, viewer ? '' : 'Saved');
  const nav = h('nav', { class: 'side', 'aria-label': 'Sections' },
    h('a', { href: '#/', class: 'back' }, '← All gigs'),
    h('div', { class: 'gig-name' }, gig.info?.project || 'Untitled gig'),
    App.pages.map((p) => h('a', { href: `#/${gig.id}/${p.id}`, class: p.id === page.id ? 'active' : null, 'aria-current': p.id === page.id ? 'page' : null },
      h('span', {}, p.title), gig.done?.[p.id] ? h('span', { class: 'tick', title: 'Marked complete' }, '✓') : null)),
    h('div', { class: 'side-foot' }, h('button', { onclick: () => App.exportGig(gig.id).catch(errMsg) }, 'Backup file'), statusEl, userBar()));
  const body = h('div', { class: 'page pg-' + page.id });
  const head = h('div', { class: 'page-head' }, h('h1', {}, page.title),
    viewer ? h('span', { class: 'badge' }, 'View only') : null,
    page.key ? App.toggle(gig.done, page.id, 'Mark as complete', () => route()) : null);
  const main = h('main', { class: 'main' }, head, body);
  // viewers: inputs stay visible but disabled; also covers content a page adds later (tabs, async lists)
  const lock = () => body.querySelectorAll('input, select, textarea').forEach((el) => { el.disabled = true; });
  if (viewer) { body.classList.add('readonly'); new MutationObserver(lock).observe(body, { childList: true, subtree: true }); }
  App.rerender = () => {
    const y = main.scrollTop;
    body.replaceChildren();
    document.querySelectorAll('body > datalist').forEach((d) => d.remove());
    try { page.render(body, gig); } catch (e) { console.error(e); body.append(h('p', { class: 'error' }, 'This page hit an error: ' + e.message)); }
    if (viewer) lock();
    main.scrollTop = y;
  };
  App.rerender();
  return h('div', { class: 'shell' + (viewer ? ' readonly' : '') }, nav, main);
}

let routing = 0;
async function route() {
  const me = ++routing;
  await flush();
  if (me !== routing) return;
  const root = document.getElementById('app');
  if (!App.user) return showLogin();
  const [, gigId, pageId] = location.hash.replace(/^#/, '').split('/');
  try {
    if (!gigId) {
      App.gig = null; App.access = null;
      await refreshList();
      if (me === routing) root.replaceChildren(renderHome());
      return;
    }
    if (App.gig?.id !== gigId) {
      root.replaceChildren(h('p', { class: 'muted loading', role: 'status' }, 'Loading…'));
      const r = await api('GET', `/api/gigs/${encodeURIComponent(gigId)}`);
      if (me !== routing) return;
      App.gig = fillSlices(r.data);
      App.gig.id = r.id;
      App.gigVersion = r.version;
      App.access = r.access;
      dirty = false; conflict = false; document.getElementById('conflict')?.remove();
    }
    root.replaceChildren(renderGig(pageId || 'overview'));
  } catch (e) {
    if (e.status === 401 || me !== routing) return;
    if (gigId) { alert('Could not open the gig: ' + e.message); location.hash = '#/'; }
    else root.replaceChildren(h('p', { class: 'error' }, 'Could not load gigs: ' + e.message));
  }
}
App.route = route;

/* ---------- suggestion picker ----------
   Replaces the browser's datalist popup for every input[list]. The native popup only shows entries matching the
   current value, so a filled box hid the rest of a brand's range. Here a box holding an exact option shows that
   option's whole brand (first word); otherwise every typed word must appear somewhere in the option. */
App.pickerMatches = (options, text) => {
  const q = (text || '').trim().toLowerCase();
  if (!q) return options;
  const exact = options.find((o) => o.toLowerCase() === q);
  if (exact && options.length <= 30) return options; // short plain lists: always show every choice
  if (exact) {
    const brand = exact.split(/\s+/)[0].toLowerCase();
    const same = options.filter((o) => o.split(/\s+/)[0].toLowerCase() === brand);
    // plain lists (groups, stands, roles) have no brand range: show everything so other choices stay visible
    return same.length > 1 ? same : options;
  }
  const words = q.split(/\s+/);
  return options.filter((o) => { const l = o.toLowerCase(); return words.every((w) => l.includes(w)); });
};
(() => {
  const MAX = 300;
  let input = null, opts = [], shown = [], active = -1;
  const list = h('div', { role: 'listbox', id: 'picker', 'aria-label': 'Suggestions' });
  const note = h('div', { class: 'pick more', 'aria-hidden': 'true' });
  const box = h('div', { class: 'picker', hidden: true }, list, note);
  // hide only: the box stays tied to the focused input so ArrowDown reopens it after Esc or a pick
  const hide = () => { box.hidden = true; input?.setAttribute('aria-expanded', 'false'); input?.removeAttribute('aria-activedescendant'); };
  const close = () => { hide(); input = null; };
  const choose = (v) => {
    input.value = v;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    hide();
  };
  function draw() {
    shown = App.pickerMatches(opts, input.value);
    active = Math.min(active, shown.length - 1);
    list.replaceChildren(...shown.slice(0, MAX).map((o, i) => h('div', {
      class: 'pick' + (i === active ? ' on' : '') + (o === input.value ? ' cur' : ''), role: 'option', id: 'pick-' + i,
      'aria-selected': String(i === active),
      onmousedown: (e) => { e.preventDefault(); choose(o); },
    }, o)));
    note.textContent = shown.length > MAX ? `+${shown.length - MAX} more — keep typing to narrow` : '';
    note.hidden = shown.length <= MAX;
    if (!shown.length) return hide();
    const r = input.getBoundingClientRect();
    const width = Math.max(r.width, 240);
    const below = innerHeight - r.bottom > 220 || r.top < 220; // flip above near the bottom edge
    Object.assign(box.style, {
      left: Math.max(4, Math.min(r.left, innerWidth - Math.min(width, 420) - 4)) + 'px', // clamp at the right edge
      minWidth: width + 'px',
      top: below ? r.bottom + 2 + 'px' : '', bottom: below ? '' : innerHeight - r.top + 2 + 'px' });
    box.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    if (active >= 0) input.setAttribute('aria-activedescendant', 'pick-' + active); else input.removeAttribute('aria-activedescendant');
    list.querySelector('.on')?.scrollIntoView({ block: 'nearest' });
  }
  function open(el) {
    // move the list off the native attribute so the browser's own popup never appears
    if (el.hasAttribute('list')) { el.dataset.list = el.getAttribute('list'); el.removeAttribute('list'); }
    const dl = document.getElementById(el.dataset.list);
    if (!dl) return;
    input = el;
    opts = [...dl.options].map((o) => o.value);
    active = -1;
    el.setAttribute('role', 'combobox');
    el.setAttribute('aria-controls', 'picker');
    el.setAttribute('aria-autocomplete', 'list');
    el.setAttribute('aria-haspopup', 'listbox');
    el.setAttribute('aria-expanded', 'false');
    el.setAttribute('autocomplete', 'off');
    draw();
  }
  document.addEventListener('focusin', (e) => {
    const el = e.target;
    if (el.tagName === 'INPUT' && (el.hasAttribute('list') || el.dataset.list)) open(el); else close();
  });
  document.addEventListener('mousedown', (e) => {
    const el = e.target;
    // clicking a box that already has focus (e.g. right after picking) reopens it
    if (el === document.activeElement && el.tagName === 'INPUT' && el.dataset.list && box.hidden) { if (el === input) draw(); else open(el); }
  });
  document.addEventListener('input', (e) => { if (e.target === input) { active = -1; draw(); } });
  document.addEventListener('focusout', (e) => { if (e.target === input) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.target !== input) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (box.hidden) return draw();
      const n = Math.min(shown.length, MAX);
      active = e.key === 'ArrowDown' ? (active + 1) % n : (active <= 0 ? n - 1 : active - 1);
      draw();
    } else if (e.key === 'Enter' && !box.hidden && active >= 0) { e.preventDefault(); choose(shown[active]); }
    else if (e.key === 'Escape' && !box.hidden) { e.preventDefault(); hide(); }
  });
  window.addEventListener('scroll', (e) => { if (input && !box.hidden && !box.contains(e.target)) hide(); }, true);
  window.addEventListener('resize', hide);
  document.addEventListener('DOMContentLoaded', () => document.body.append(box));
  if (document.body) document.body.append(box);
})();


async function boot() {
  const [inv] = await Promise.all([api('GET', '/api/inventory').catch(() => null), refreshList().catch(() => {})]);
  App._inv = inv?.items?.length ? inv.items : null; // null -> inventory() seeds from App.APEX_GEAR
  await route();
}
App.start = async () => {
  window.addEventListener('hashchange', route);
  try {
    const r = await api('GET', '/api/me');
    App.user = r.user; csrf = r.csrf;
    await boot();
  } catch (e) {
    if (e.status !== 401) document.getElementById('app').replaceChildren(h('p', { class: 'error' }, 'Could not reach the server: ' + e.message));
  }
};
