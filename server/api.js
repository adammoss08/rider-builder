const express = require('express');
const { hashPassword, verifyPassword, fakeVerify, createLimiter, ipBucket, newId } = require('./auth');
const { tx } = require('./db');

const ID_RE = /^[a-z0-9]{6,32}$/;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const ROLES = ['admin', 'editor', 'viewer'];
const MAX_GIG = 5 * 1024 * 1024;
const MAX_FILE = 25 * 1024 * 1024;
const SAFE_TYPE = /^(image\/(png|jpeg|gif|webp|avif|bmp)|application\/pdf|text\/plain|application\/octet-stream)$/;

class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const bad = (msg) => new HttpError(400, msg);
const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const now = () => new Date().toISOString();

const isFileKey = (k) => k === 'fileId' || /FileId$/.test(k);
function fileIds(obj, out = []) {
  if (obj && typeof obj === 'object') for (const [k, v] of Object.entries(obj)) {
    if (isFileKey(k) && typeof v === 'string' && v) out.push(v);
    else fileIds(v, out);
  }
  return out;
}
const remap = (data, map) => JSON.parse(JSON.stringify(data, (k, v) => (isFileKey(k) && typeof v === 'string' && map.has(v) ? map.get(v) : v)));

function cleanEmail(e) {
  e = String(e ?? '').trim().toLowerCase();
  if (e.length > 254 || !EMAIL_RE.test(e)) throw bad('Invalid email');
  return e;
}
function cleanName(n) {
  n = String(n ?? '').trim();
  if (n.length > 100) throw bad('Name too long (max 100)');
  return n;
}
function cleanRole(r) { if (!ROLES.includes(r)) throw bad('Invalid role'); return r; }
function cleanPassword(p) { if (typeof p !== 'string' || p.length < 10 || p.length > 1024) throw bad('Password must be 10-1024 characters'); return p; }
function cleanData(d) {
  if (!isObj(d)) throw bad('data must be an object');
  if (JSON.stringify(d).length > MAX_GIG) throw new HttpError(413, 'Gig too large (max 5 MB)');
  // file ids end up in /api/files/<id> URLs on other users' screens; anything else could path-traverse (e.g. "../gigs/x")
  if (fileIds(d).some((id) => !ID_RE.test(id))) throw bad('Invalid file id');
  return d;
}
const contentDisposition = (kind, name) => {
  const ascii = name.replace(/[^\w. -]/g, '_').slice(0, 100) || 'file';
  return `${kind}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name).replace(/['()*]/g, (c) => '%' + c.charCodeAt(0).toString(16))}`;
};

function createApi({ db, auth }) {
  const r = express.Router();
  const ipLimit = createLimiter();
  const emailLimit = createLimiter(); // per email+IP: 5 — a stranger can only lock out themselves
  const acctLimit = createLimiter(50); // per email across all IPs: caps spread-out guessing at one account
  const knownIps = new Map(); // email -> IP buckets that logged in OK; these skip acctLimit so attackers can't lock the owner out
  const get = (sql, ...a) => db.prepare(sql).get(...a);
  const all = (sql, ...a) => db.prepare(sql).all(...a);
  const run = (sql, ...a) => db.prepare(sql).run(...a);

  // ---- permissions ----
  function accessOf(user, gig) {
    if (gig.owner_id === user.id) return 'owner';
    if (user.role === 'admin') return 'admin';
    const s = get('SELECT role FROM gig_shares WHERE gig_id = ? AND user_id = ?', gig.id, user.id);
    if (!s) return 'none';
    return user.role === 'viewer' ? 'viewer' : s.role;
  }
  const CAN = { read: ['owner', 'editor', 'viewer', 'admin'], write: ['owner', 'editor', 'admin'], manage: ['owner', 'admin'] };
  // Loads a gig and checks the needed level; no access at all looks like 404.
  function gigFor(req, id, need = 'read') {
    const gig = ID_RE.test(id) ? get('SELECT * FROM gigs WHERE id = ?', id) : null;
    const access = gig ? accessOf(req.user, gig) : 'none';
    if (access === 'none') throw new HttpError(404, 'Gig not found');
    if (!CAN[need].includes(access)) throw new HttpError(403, 'Not allowed');
    return { gig, access };
  }
  const canCreate = (req) => { if (req.user.role === 'viewer') throw new HttpError(403, 'Viewers cannot create gigs'); };
  const adminOnly = (req, res, next) => (req.user.role === 'admin' ? next() : res.status(403).json({ error: 'Admin only' }));

  const insertGig = (id, owner, data) => run('INSERT INTO gigs (id, owner_id, data, version, created, updated) VALUES (?,?,?,1,?,?)', id, owner, JSON.stringify(data), now(), now());
  const insertFile = (gigId, owner, name, type, buf) => {
    const id = newId();
    run('INSERT INTO files (id, gig_id, owner_id, name, type, size, data, created) VALUES (?,?,?,?,?,?,?,?)', id, gigId, owner, name, type, buf.length, buf, now());
    return id;
  };

  // ---- public ----
  r.get('/health', (req, res) => res.json({ ok: true }));

  r.post('/login', async (req, res) => {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = req.body?.password;
    if (typeof password !== 'string' || !email) throw bad('Email and password required');
    // email bucket is per email+IP so someone else's wrong guesses can't lock the real user out; the IP cap still applies
    const ip = ipBucket(req.ip); // IPv6 grouped by /64 so one host can't rotate addresses
    const acKey = email.slice(0, 254), ipKey = ip, emKey = `${acKey}|${ip}`;
    const known = knownIps.get(acKey)?.has(ip);
    if (password.length > 1024) throw bad('Password too long');
    if (ipLimit.blocked(ipKey) || emailLimit.blocked(emKey) || (!known && acctLimit.blocked(acKey))) return res.status(429).json({ error: 'Too many attempts. Try again later.' });
    // Count the attempt before the async scrypt so parallel guesses can't race past the limit.
    ipLimit.fail(ipKey); emailLimit.fail(emKey); if (!known) acctLimit.fail(acKey);
    const u = get('SELECT * FROM users WHERE email = ?', email);
    let ok = false;
    if (u) ok = await verifyPassword(password, u.pass_hash); else await fakeVerify(password);
    if (!ok) return res.status(401).json({ error: 'Wrong email or password' });
    emailLimit.clear(emKey); ipLimit.clear(ipKey);
    const set = knownIps.get(acKey) || new Set(); set.add(ip); if (set.size > 20) set.delete(set.values().next().value);
    knownIps.delete(acKey); knownIps.set(acKey, set); // re-insert = most recent; Map keeps insertion order
    if (knownIps.size > 10000) knownIps.delete(knownIps.keys().next().value); // memory cap: evict least recently used account only
    const csrf = auth.startSession(res, u.id);
    res.json({ user: { id: u.id, email: u.email, name: u.name, role: u.role }, csrf });
  });

  // ---- everything below needs a session ----
  r.use(auth.requireAuth);

  r.post('/logout', (req, res) => { auth.endSession(req, res); res.json({ ok: true }); });
  r.get('/me', (req, res) => res.json({ user: req.user, csrf: req.csrf }));

  r.post('/me/password', async (req, res) => {
    const { current, next } = req.body || {};
    cleanPassword(next);
    const u = get('SELECT pass_hash FROM users WHERE id = ?', req.user.id);
    if (typeof current !== 'string' || !(await verifyPassword(current, u.pass_hash))) return res.status(403).json({ error: 'Current password is wrong' });
    const h = await hashPassword(next);
    run('UPDATE users SET pass_hash = ? WHERE id = ?', h, req.user.id);
    run('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?', req.user.id, req.tokenHash);
    res.json({ ok: true });
  });

  // ---- gigs ----
  r.get('/gigs', (req, res) => {
    const rows = all(`SELECT g.id, g.updated, g.owner_id, o.email AS oemail, o.name AS oname,
        json_extract(g.data,'$.info.project') AS name, json_extract(g.data,'$.info.artist') AS artist,
        json_extract(g.data,'$.info.date') AS date, json_extract(g.data,'$.invoice.number') AS invoiceNumber,
        s.role AS srole
      FROM gigs g JOIN users o ON o.id = g.owner_id
      LEFT JOIN gig_shares s ON s.gig_id = g.id AND s.user_id = ?
      WHERE ? = 'admin' OR g.owner_id = ? OR s.user_id IS NOT NULL ORDER BY g.updated DESC`, req.user.id, req.user.role, req.user.id);
    res.json(rows.map((g) => ({
      id: g.id, name: g.name ?? '', artist: g.artist ?? '', date: g.date ?? '', invoiceNumber: g.invoiceNumber ?? '', updated: g.updated,
      owner: { id: g.owner_id, email: g.oemail, name: g.oname },
      access: g.owner_id === req.user.id ? 'owner' : req.user.role === 'admin' ? 'admin' : req.user.role === 'viewer' ? 'viewer' : g.srole,
    })));
  });

  r.post('/gigs', (req, res) => {
    canCreate(req);
    const data = cleanData(req.body?.data);
    const id = newId();
    data.id = id; data.updated = now();
    insertGig(id, req.user.id, data);
    res.json({ id, version: 1, data });
  });

  r.get('/gigs/:id', (req, res) => {
    const { gig, access } = gigFor(req, req.params.id);
    res.json({ id: gig.id, version: gig.version, access, data: JSON.parse(gig.data) });
  });

  r.put('/gigs/:id', (req, res) => {
    const { gig } = gigFor(req, req.params.id, 'write');
    const data = cleanData(req.body?.data);
    if (!Number.isInteger(req.body.version)) throw bad('version required');
    data.id = gig.id; data.updated = now();
    const ch = run('UPDATE gigs SET data = ?, version = version + 1, updated = ? WHERE id = ? AND version = ?', JSON.stringify(data), data.updated, gig.id, req.body.version);
    if (!ch.changes) return res.status(409).json({ error: 'This gig was changed elsewhere. Reload to continue.' });
    res.json({ version: req.body.version + 1 });
  });

  r.delete('/gigs/:id', (req, res) => {
    const { gig } = gigFor(req, req.params.id, 'manage');
    run('DELETE FROM gigs WHERE id = ?', gig.id); // files and shares cascade
    res.json({ ok: true });
  });

  r.post('/gigs/:id/duplicate', (req, res) => {
    canCreate(req);
    const { gig } = gigFor(req, req.params.id);
    const id = newId();
    tx(db, () => {
      insertGig(id, req.user.id, { id }); // placeholder: files reference the gig
      const map = new Map();
      for (const f of all('SELECT * FROM files WHERE gig_id = ?', gig.id)) map.set(f.id, insertFile(id, req.user.id, f.name, f.type, f.data));
      const data = remap(JSON.parse(gig.data), map);
      data.id = id; data.updated = now();
      data.info = isObj(data.info) ? data.info : {};
      data.info.project = `${data.info.project || ''} (copy)`.trim();
      run('UPDATE gigs SET data = ?, updated = ? WHERE id = ?', JSON.stringify(data), data.updated, id);
    });
    res.json({ id });
  });

  r.get('/gigs/:id/export', (req, res) => {
    const { gig } = gigFor(req, req.params.id);
    const data = JSON.parse(gig.data);
    const files = {};
    for (const fid of fileIds(data)) {
      const f = get('SELECT name, type, data FROM files WHERE id = ? AND gig_id = ?', fid, gig.id);
      if (f) files[fid] = { name: f.name, data: `data:${f.type};base64,${Buffer.from(f.data).toString('base64')}` };
    }
    res.json({ format: 'rider-builder', version: 1, gig: data, files });
  });

  // Big body is parsed only after auth and the role check.
  r.post('/import', (req, res, next) => { canCreate(req); next(); }, express.json({ limit: '60mb' }), (req, res) => {
    const b = req.body;
    if (!isObj(b) || b.format !== 'rider-builder' || !isObj(b.gig)) throw bad('Not a Rider Builder backup file');
    if (b.files != null && !isObj(b.files)) throw bad('Invalid files');
    const id = newId();
    tx(db, () => {
      insertGig(id, req.user.id, { id }); // placeholder so files can reference it
      const map = new Map();
      for (const [fid, f] of Object.entries(b.files || {})) {
        const m = typeof f?.data === 'string' && /^data:([^;,]*)(;base64)?,/.exec(f.data);
        if (!m) continue;
        const body = f.data.slice(m[0].length);
        let buf;
        try { buf = m[2] ? Buffer.from(body, 'base64') : Buffer.from(decodeURIComponent(body)); } catch { throw bad('Malformed data URL in files'); }
        if (buf.length > MAX_FILE) throw new HttpError(413, 'Embedded file too large');
        const type = /^[\w.+-]+\/[\w.+-]+$/.test(m[1]) ? m[1].toLowerCase() : 'application/octet-stream';
        map.set(fid, insertFile(id, req.user.id, String(f.name || '').slice(0, 255), type, buf));
      }
      const data = cleanData(remap(b.gig, map));
      data.id = id; data.updated = now();
      run('UPDATE gigs SET data = ?, updated = ? WHERE id = ?', JSON.stringify(data), data.updated, id);
    });
    res.json({ id });
  });

  // ---- shares ----
  r.get('/gigs/:id/shares', (req, res) => {
    const { gig } = gigFor(req, req.params.id, 'manage');
    res.json(all('SELECT u.id AS userId, u.email, u.name, s.role FROM gig_shares s JOIN users u ON u.id = s.user_id WHERE s.gig_id = ?', gig.id));
  });
  r.post('/gigs/:id/shares', (req, res) => {
    const { gig } = gigFor(req, req.params.id, 'manage');
    const email = cleanEmail(req.body?.email);
    const role = req.body?.role;
    if (role !== 'editor' && role !== 'viewer') throw bad('Role must be editor or viewer');
    const u = get('SELECT id FROM users WHERE email = ?', email);
    if (!u) throw new HttpError(404, 'No user with that email');
    if (u.id === gig.owner_id) throw bad('That user already owns this gig');
    run('INSERT INTO gig_shares (gig_id, user_id, role) VALUES (?,?,?) ON CONFLICT(gig_id, user_id) DO UPDATE SET role = excluded.role', gig.id, u.id, role);
    res.json({ ok: true });
  });
  r.delete('/gigs/:id/shares/:userId', (req, res) => {
    const { gig } = gigFor(req, req.params.id, 'manage');
    run('DELETE FROM gig_shares WHERE gig_id = ? AND user_id = ?', gig.id, req.params.userId);
    res.json({ ok: true });
  });

  // ---- files ----
  r.post('/files', express.raw({ type: '*/*', limit: '25mb' }), (req, res) => {
    const gigId = String(req.query.gig || '');
    const { gig } = gigFor(req, gigId, 'write');
    if (!Buffer.isBuffer(req.body) || !req.body.length) throw bad('Empty file');
    let name = 'file';
    const hdr = req.get('x-filename');
    if (hdr) {
      try { name = decodeURIComponent(hdr); } catch { throw bad('Bad X-Filename'); }
      if (!name || name.length > 255) throw bad('Filename must be 1-255 characters');
    }
    const t = (req.get('content-type') || '').split(';')[0].trim().toLowerCase();
    const type = /^[\w.+-]+\/[\w.+-]+$/.test(t) ? t : 'application/octet-stream';
    res.json({ id: insertFile(gig.id, req.user.id, name, type, req.body) });
  });
  function fileFor(req, need) {
    const f = ID_RE.test(req.params.id) ? get('SELECT * FROM files WHERE id = ?', req.params.id) : null;
    if (!f) throw new HttpError(404, 'File not found');
    gigFor(req, f.gig_id, need);
    return f;
  }
  r.get('/files/:id', (req, res) => {
    const f = fileFor(req, 'read');
    const safe = SAFE_TYPE.test(f.type);
    res.set({
      'Content-Type': safe ? f.type : 'application/octet-stream',
      'Content-Disposition': contentDisposition(safe ? 'inline' : 'attachment', f.name),
      'X-Content-Type-Options': 'nosniff',
    });
    res.send(Buffer.from(f.data));
  });
  r.delete('/files/:id', (req, res) => {
    run('DELETE FROM files WHERE id = ?', fileFor(req, 'write').id);
    res.json({ ok: true });
  });

  // ---- inventory ----
  r.get('/inventory', (req, res) => {
    const s = get("SELECT value FROM settings WHERE key = 'inventory'");
    res.json({ items: s ? JSON.parse(s.value) : null });
  });
  r.put('/inventory', adminOnly, (req, res) => {
    if (!Array.isArray(req.body?.items)) throw bad('items must be an array');
    run("INSERT INTO settings (key, value) VALUES ('inventory', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", JSON.stringify(req.body.items));
    res.json({ ok: true });
  });

  // ---- users (admin) ----
  const isLastAdmin = () => get("SELECT COUNT(*) AS n FROM users WHERE role = 'admin'").n <= 1;
  r.use('/users', adminOnly);
  r.get('/users', (req, res) => res.json(all('SELECT id, email, name, role, created FROM users ORDER BY created')));
  r.post('/users', async (req, res) => {
    const b = req.body || {};
    const email = cleanEmail(b.email), name = cleanName(b.name), role = cleanRole(b.role);
    cleanPassword(b.password);
    if (get('SELECT 1 FROM users WHERE email = ?', email)) throw new HttpError(409, 'Email already in use');
    const id = newId();
    run('INSERT INTO users (id, email, name, role, pass_hash, created) VALUES (?,?,?,?,?,?)', id, email, name, role, await hashPassword(b.password), now());
    res.json({ id });
  });
  r.patch('/users/:id', async (req, res) => {
    const u = get('SELECT * FROM users WHERE id = ?', req.params.id);
    if (!u) throw new HttpError(404, 'User not found');
    const b = req.body || {};
    const name = b.name !== undefined ? cleanName(b.name) : u.name;
    const role = b.role !== undefined ? cleanRole(b.role) : u.role;
    if (b.role !== undefined && role !== u.role) {
      if (u.id === req.user.id) throw bad("Can't change your own role");
      if (u.role === 'admin' && isLastAdmin()) throw bad("Can't demote the last admin");
    }
    const hash = b.password !== undefined ? await hashPassword(cleanPassword(b.password)) : u.pass_hash;
    run('UPDATE users SET name = ?, role = ?, pass_hash = ? WHERE id = ?', name, role, hash, u.id);
    if (b.password !== undefined) run('DELETE FROM sessions WHERE user_id = ?', u.id);
    res.json({ ok: true });
  });
  r.delete('/users/:id', (req, res) => {
    if (req.params.id === req.user.id) throw bad("You can't delete yourself");
    const target = get('SELECT role FROM users WHERE id = ?', req.params.id);
    if (!target) throw new HttpError(404, 'User not found');
    if (target.role === 'admin' && isLastAdmin()) throw bad("Can't delete the last admin");
    tx(db, () => {
      run('UPDATE gigs SET owner_id = ? WHERE owner_id = ?', req.user.id, req.params.id);
      run('UPDATE files SET owner_id = ? WHERE owner_id = ?', req.user.id, req.params.id);
      run('DELETE FROM users WHERE id = ?', req.params.id); // sessions and shares cascade
    });
    res.json({ ok: true });
  });

  r.use((req, res) => res.status(404).json({ error: 'Not found' }));
  return r;
}

module.exports = { createApi, HttpError };
