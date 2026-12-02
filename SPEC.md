# Rider Builder — spec & page contract

A multi-user technical-rider builder for ApexAV. A small Node + Express server serves the frontend and a JSON API; data lives in SQLite (Node's built-in `node:sqlite`) on a Docker volume. The frontend stays plain HTML/CSS/JS with classic `<script>` tags — no build step, no framework.

## Files
- `index.html` loads `css/app.css`, `js/core.js`, `js/gear/*.js`, every `js/pages/*.js`, then calls `App.start()`.
- `js/core.js`: API client store, router, login/account/users/share screens, UI helpers. **Owned by the orchestrator.**
- `js/pages/<name>.js`: one file per page, each calls `App.page({...})`. A builder only touches its own page files.
- `js/gear/*.js`: the gear catalogue (`App.GEAR`) and ApexAV's default inventory (`App.APEX_GEAR`).
- Page-specific CSS: call `App.css(\`...\`)` at the top of your page file. Prefix every selector with your page class (e.g. `.pg-audio ...`) so pages never clash. Use the CSS variables in `css/app.css`.
- `server/`: `index.js` (Express app + startup), `db.js` (schema), `auth.js` (scrypt hashing, sessions, CSRF, login rate limit), `api.js` (routes). `server/test/*.test.js` — API tests (`npm test`, Node's built-in test runner).
- `Dockerfile`, `docker-compose.yml`, `.env.example`.
- `tests/selftest.html` — frontend pure-function checks (open via the running server at `/tests/selftest.html`).

## Architecture
- Express serves only `index.html`, `css/`, `js/`, `assets/`, `tests/` as static files, plus `/api/*`. Server dependencies: `express` only.
- **Database** (`$DATA_DIR/rider.db`): `users(id, email UNIQUE, name, role, pass_hash, created)`, `sessions(token_hash, user_id, csrf, expires)`, `gigs(id, owner_id, data JSON, version, created, updated)`, `gig_shares(gig_id, user_id, role)`, `files(id, gig_id, owner_id, name, type, size, data BLOB, created)`, `settings(key, value)`.
- **Passwords**: `crypto.scrypt` (N=2^15, r=8, p=1, 16-byte salt), compared with `timingSafeEqual`. Min length 10.
- **Sessions**: random 32-byte token in cookie `rid` (`HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` when `COOKIE_SECURE=true`); only its SHA-256 is stored. 14-day expiry, sliding. Logout and password change delete sessions.
- **CSRF**: every non-GET `/api` request (except `POST /api/login`) must send header `X-CSRF-Token` equal to the session's token (returned by login and `GET /api/me`). Requests with a foreign `Origin` are rejected.
- **Login rate limit**: in memory, per IP and per email: 5 failures in 15 minutes → `429` until the window passes.
- **Roles**: `admin` (manage users, full access to all gigs, edit the ApexAV gear list), `editor` (create gigs; edit own gigs and gigs shared with them as editor), `viewer` (read, export, print only — cannot create gigs). Gig access for a user is one of `owner | editor | viewer | admin | none`: owner if they own it; else `admin` if role admin; else the share role, capped at `viewer` when the user's own role is viewer. Writes need `owner | editor | admin`; delete and sharing need `owner | admin`.
- **Concurrency**: each gig has an integer `version`. `PUT` must send the version it loaded; if it's stale the server answers `409` and the client asks the user to reload.
- **Proxy**: `TRUST_PROXY` (e.g. `1`) is passed to Express `trust proxy`, so `X-Forwarded-For/Proto` give the client IP (rate limit) and HTTPS.
- **First run**: if there are no users, create an admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD` (server refuses to start without them).
- **Config (.env)**: `PORT` (8080), `DATA_DIR` (/data), `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`, `COOKIE_SECURE` (true), `TRUST_PROXY` (1), `NODE_ENV` (production).

## API
All JSON. Errors: `{ "error": "message" }` with 400 (validation), 401 (not logged in), 403 (forbidden / bad CSRF), 404, 409 (stale version / duplicate email), 413 (too large), 429 (rate limited).

| Method & path | Body → response | Access |
|---|---|---|
| `GET /api/health` | → `{ok:true}` | public |
| `POST /api/login` | `{email, password}` → `{user, csrf}` + sets cookie | public |
| `POST /api/logout` | → `{ok:true}`, clears cookie | logged in |
| `GET /api/me` | → `{user:{id,email,name,role}, csrf}` | logged in |
| `POST /api/me/password` | `{current, next}` → `{ok:true}` (other sessions ended) | logged in |
| `GET /api/gigs` | → `[{id, name, artist, date, invoiceNumber, updated, owner:{id,email,name}, access}]` | logged in (admin sees all) |
| `POST /api/gigs` | `{data}` → `{id, version, data}` | editor, admin |
| `GET /api/gigs/:id` | → `{id, version, access, data}` | any access |
| `PUT /api/gigs/:id` | `{data, version}` → `{version}` or 409 | owner, editor, admin |
| `DELETE /api/gigs/:id` | → `{ok:true}` (also deletes its files and shares) | owner, admin |
| `POST /api/gigs/:id/duplicate` | → `{id}` (copies files; caller becomes owner) | any access, caller editor/admin |
| `GET /api/gigs/:id/export` | → backup JSON `{format:'rider-builder', version:1, gig, files:{id:{name,data:dataURL}}}` | any access |
| `POST /api/import` | backup JSON (≤ 60 MB) → `{id}` | editor, admin |
| `GET /api/gigs/:id/shares` | → `[{userId, email, name, role}]` | owner, admin |
| `POST /api/gigs/:id/shares` | `{email, role:'editor'|'viewer'}` → `{ok:true}` (upsert) | owner, admin |
| `DELETE /api/gigs/:id/shares/:userId` | → `{ok:true}` | owner, admin |
| `POST /api/files?gig=:id` | raw body; headers `Content-Type`, `X-Filename` (URI-encoded); ≤ 25 MB → `{id}` | write access to gig |
| `GET /api/files/:id` | → the bytes (`Content-Type`, `Content-Disposition: inline`, `X-Content-Type-Options: nosniff`) | read access to its gig |
| `DELETE /api/files/:id` | → `{ok:true}` | write access to its gig |
| `GET /api/inventory` | → `{items: [...] | null}` (null = use `App.APEX_GEAR`) | logged in |
| `PUT /api/inventory` | `{items}` → `{ok:true}` | admin |
| `GET /api/users` | → `[{id,email,name,role,created}]` | admin |
| `POST /api/users` | `{email, name, role, password}` → `{id}` | admin |
| `PATCH /api/users/:id` | `{name?, role?, password?}` → `{ok:true}` (password change ends their sessions) | admin |
| `DELETE /api/users/:id` | → `{ok:true}`; their gigs move to the deleting admin; can't delete yourself | admin |

Validation: email `^[^@\s]+@[^@\s]+\.[^@\s]+$` (lower-cased, ≤ 254), role in the set, names ≤ 100 chars, ids `^[a-z0-9]{6,32}$`, gig `data` a plain object ≤ 5 MB serialized; the server overwrites `data.id` with the gig's id.

## Page contract
```js
App.page({
  id: 'audio',            // route id: #/<gigId>/audio
  title: 'Audio',         // sidebar label
  order: 20,              // sidebar order (see table below)
  key: 'audio',           // the gig slice this page owns (omit if it owns none)
  defaults() {},          // blank slice for a new gig
  festival() {},          // optional: slice for the "Festival headliner" template (realistic, filled-in)
  render(el, gig) {},     // build the page UI into el (el is empty; class `pg-<id>` already on it)
  print(gig) {},          // optional: HTML string for the exported rider/PDF. Return '' to skip. Escape user text with App.esc.
  printTitle: 'Audio',    // optional heading for the print section
  equipment(gig) {},      // optional: [{cat, item, qty, notes, provider}] for the Equipment Summary
});
```
Edits go straight into the `gig` object, then call `App.save()`. Re-render a page with `App.rerender()`.
Old gigs may lack fields you add later: read defensively (`gig.audio.rf?.mics || []`).

| order | id | file | key |
|---|---|---|---|
| 10 | overview | overview.js | info |
| 20 | audio | audio.js | audio |
| 30 | patch | patch.js | patch |
| 40 | stage | stage.js | stage |
| 50 | backline | backline.js | backline |
| 60 | lighting | lighting.js | lighting |
| 70 | production | production.js | production |
| 80 | hospitality | hospitality.js | hospitality |
| 85 | crew | hospitality.js | crew |
| 90 | conditions | conditions.js | conditions |
| 95 | summary | summary.js | — |
| 100 | invoice | invoice.js | invoice |
| 110 | document | document.js | export |

## Core helpers (js/core.js)
- `App.h(tag, attrs, ...children)` — DOM builder. `attrs`: `class`, `style` (string), `onclick`/`oninput`/… (functions), anything else becomes an attribute (`true` → present, `false`/`null`/`undefined` → absent). Children: nodes, strings, numbers, arrays, null (skipped). For SVG use `App.svg(tag, attrs, ...children)` (same API, SVG namespace).
- `App.esc(s)` — HTML-escape for print strings.
- `App.uid()` — short random id. Every row object has an `id`.
- `App.save()` — debounced persist of the current gig.
- `App.rerender()` — re-render the current page.
- `App.css(str)` — inject page CSS.
- `App.PROVIDERS` = `['Local', 'Venue', 'Performer']` (who provides an item; default `'Local'`).
- `App.field(obj, key, opts)` — labelled input bound to `obj[key]`. `opts`: `label`, `type` (`text` default, `number`, `textarea`, `select`, `checkbox`, `date`, `time`, `email`, `tel`, `provider`), `options` (array of strings or `{value,label}`), `list` (array → datalist suggestions on a text input), `placeholder`, `onChange(value)`, `wide` (spans the full grid row), `hint`.
- `App.grid(...fields)` — responsive form grid wrapper.
- `App.card(title, desc, ...children)` — section card. `title`/`desc` may be null.
- `App.table(rows, cols, opts)` — editable table bound to the `rows` array (mutates it in place).
  - `cols`: `[{key, label, type, options, list, width, placeholder, render(row, refresh)}]`. Types as `App.field`. `render` returns a custom cell node.
  - `opts`: `newRow()` → object (id added automatically), `addLabel`, `onChange()` (after add/delete/reorder), `onCell(row, key, value)` (after a cell edit), `groupBy` (row key; shows group header rows), `empty` (text), `reorder` (default true; drag handle), `extraButtons` (array of nodes beside Add).
  - Returns an element; `el.refresh()` redraws it.
- `App.tabs(items, memoryKey)` — sub-tab strip. `items: [{id, label, render(el)}]`. Remembers the active tab per session.
- `App.toggle(obj, key, label, onChange)` — switch-style checkbox bound to `obj[key]`.
- `App.money(cents)` — `$1,234.56` (AUD, en-AU). Money is always integer cents.
- `App.files.put(file) → Promise<id>`, `App.files.get(id) → Promise<Blob|undefined>`, `App.files.url(id) → Promise<url|null>`, `App.files.del(id)`. Uploads are stored on the server against the open gig; keep only the id in the gig, in a property named `fileId` or ending in `FileId` (export/duplicate find them by that name).
- `App.upload({label, accept, maxMB, onFile(id, file)})` — button + drop zone that stores the file and calls back.
- `App.logoSrc(gig) → Promise<string>` — uploaded cover logo or `assets/apexav-logo.png`.
- `App.go(pageId)` — navigate within the current gig. `App.link(pageId, text)` — anchor node.
- `App.gig` — the open gig. `App.access` — the current user's access to it (`owner|editor|viewer|admin`); pages render read-only for viewers (core disables inputs). `App.user` — `{id,email,name,role}`. `App.pages` — registered pages, sorted by order.

## Gig schema
Top level (stored as the gig's `data`): `{ id, created, updated, template, done: {pageId: bool}, info, audio, patch, stage, backline, lighting, production, hospitality, crew, conditions, invoice, export }`.

```js
info: {
  project, artist, event, venue, city, date /* yyyy-mm-dd */, showTime, setLength,
  preparedBy, role, company, email, phone, intro,
  logoFileId /* null = ApexAV default */,
  contacts:   [{id, role, name, phone, email}],
  performers: [{id, name, role, role2, notes}],
}
audio: {
  inputs:  [{id, ch, patch, group, name, mic, stand, phantom /*bool*/, wireless, provider, notes}],
  inputOpts:  {autoNumber: true, showPatch: true, showPhantom: true},
  outputs: [{id, mix, patch, dest, type, format /*'Mono'|'Stereo'*/, equipment, qty, provider, notes}],
  outputOpts: {autoNumber: true, showPatch: true},
  consoles: [{id, role /*FOH|Monitor|Broadcast|Other*/, family, model, exact /*bool*/, alternatives, stageboxes /*text*/, provider, location, notes}],
  engineerRequests: '',
  rf: {
    mics: [{id, system, model, band, qty, provider, notes}],
    iems: [{id, system, model, band, qty, provider, notes}],
    antennas: '', distribution: '', batteries: '', notes: '',
    advanced: false,
    coordination: '', permittedBands: '', tuningRanges: '', scan: '', antennaPlacement: '', licensing: '',
  },
}
patch: {
  devices: [{id, type /*Stagebox|Network|Console local I/O|Splitter|Other*/, name, model, ins, outs, location, connection, provider, notes}],
  split: '', splitNotes: '',
  routes: [{id, source, connection, dest, channels, purpose}],
  routingNotes: '', diagramFileId: null,
  network: {protocol, topology, redundancy, clock, sampleRate, notes},
}
stage: { w: 10, d: 8, unit: 'm', items: [{id, type, label, x, y, w, d, rot, h, notes}], notes: '' }
       // x, y = item centre in metres from the stage's upstage-left corner as drawn (upstage at top, audience at bottom); w, d in metres; rot in degrees; h = riser height cm
backline: { drums: [], guitar: [], bass: [], keys: [], instruments: [], percussion: [], playback: [], support: [], notes: '' }
          // each row: {id, item, model, qty, provider, notes}
lighting: {
  provider, console, altConsoles, showFile, consoleNotes,
  fixtures: [{id, type, model, qty, position, notes}],
  haze: {type /*Haze|Fog|Low fog|None*/, fluid /*Water-based|Oil-based|Glycol|Other*/, notes},
  rig: {trim, trusses, motors, points, rigNotes, power, distro, powerNotes, universes, nodes, protocols: [], wirelessDmx, houseLights, timecode, isolation, controlNotes},
  crew: {runBy, followspots, spotOps, spotModel, spotPosition, techs, programming, strobe, laser, haze, fireIsolation, safetyNotes},
  files: [{id, name, size, fileId}],
  notes: '',
}
production: { video: [], scenic: [], structures: [], sfx: [], other: [] }   // each row: {id, item, details, qty, source, position, notes}
hospitality: { party: [{id, name, role, phone}], catering: {...}, dressing: {...}, hotel: {...}, transport: {...}, notes: '' }
crew: { rows: [{id, role, qty, call, hours, notes}], notes: '' }
conditions: { sections: [{id, group, title, include, required: [], preferred: [], approval: [], notAccepted: []}] }
invoice: {
  number, issueDate, dueDate, from, abn, billTo, billToAbn, reference, gstRegistered: true,
  lines: [{id, cat, desc, qty, unit, rateCents}],
  crew:  [{id, role, name, qty, days, rateCents}],
  depositPct: 0, notes, payment /* bank details text */,
}
export: { order: [pageId...], include: {pageId: bool}, watermark: false, accent: '#16b8c4' }
```

## Style
Dark UI with the ApexAV cyan accent (`--accent`). Dense, readable. Every input has a label. Buttons are real `<button>`s with text. Keyboard-usable.
Print output (`print(gig)`) is black on white, uses simple tables (`<table class="p-table">`), headings `<h3>`, and must not depend on screen CSS.
