const crypto = require('node:crypto');

const DAY = 86400000;
const SESSION_MS = 14 * DAY;
const scrypt = (pw, salt) => new Promise((res, rej) =>
  crypto.scrypt(pw, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 128 * 1024 * 1024 }, (e, k) => (e ? rej(e) : res(k))));

async function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  return `scrypt$${salt.toString('hex')}$${(await scrypt(pw, salt)).toString('hex')}`;
}
async function verifyPassword(pw, stored) {
  const [, s, h] = String(stored).split('$');
  const want = Buffer.from(h || '', 'hex');
  const got = await scrypt(pw, Buffer.from(s || '', 'hex'));
  return want.length === got.length && crypto.timingSafeEqual(want, got);
}
let dummy;
// Burn the same scrypt time when the email is unknown.
async function fakeVerify(pw) { dummy ||= await hashPassword('x'); await verifyPassword(pw, dummy); }

const sha = (t) => crypto.createHash('sha256').update(t).digest('hex');
const newId = () => crypto.randomBytes(10).toString('hex');

function createAuth(db, { cookieSecure }) {
  const q = {
    ins: db.prepare('INSERT INTO sessions (token_hash, user_id, csrf, expires) VALUES (?,?,?,?)'),
    get: db.prepare('SELECT s.csrf, s.expires, u.id, u.email, u.name, u.role FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires > ?'),
    ext: db.prepare('UPDATE sessions SET expires = ? WHERE token_hash = ?'),
    del: db.prepare('DELETE FROM sessions WHERE token_hash = ?'),
    purge: db.prepare('DELETE FROM sessions WHERE expires <= ?'),
  };
  const cookie = (v, maxAge) => `rid=${v}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${cookieSecure ? '; Secure' : ''}`;
  const tokenOf = (req) => /(?:^|;\s*)rid=([A-Za-z0-9_-]+)/.exec(req.headers.cookie || '')?.[1];
  let n = 0;

  function startSession(res, userId) {
    const token = crypto.randomBytes(32).toString('base64url');
    const csrf = crypto.randomBytes(24).toString('base64url');
    if (++n % 50 === 1) q.purge.run(Date.now());
    q.ins.run(sha(token), userId, csrf, Date.now() + SESSION_MS);
    res.append('Set-Cookie', cookie(token, SESSION_MS / 1000));
    return csrf;
  }
  function endSession(req, res) {
    const t = tokenOf(req);
    if (t) q.del.run(sha(t));
    res.append('Set-Cookie', cookie('', 0));
  }
  // Requires a session; enforces CSRF on non-GET. Sets req.user / req.csrf / req.tokenHash.
  function requireAuth(req, res, next) {
    const t = tokenOf(req);
    const row = t && q.get.get(sha(t), Date.now());
    if (!row) return res.status(401).json({ error: 'Not logged in' });
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      const sent = Buffer.from(String(req.get('x-csrf-token') || ''));
      const want = Buffer.from(row.csrf);
      if (sent.length !== want.length || !crypto.timingSafeEqual(sent, want)) return res.status(403).json({ error: 'Bad CSRF token' });
    }
    if (row.expires - Date.now() < SESSION_MS - 3600000) { // slide, at most hourly
      q.ext.run(Date.now() + SESSION_MS, sha(t));
      res.append('Set-Cookie', cookie(t, SESSION_MS / 1000));
    }
    req.user = { id: row.id, email: row.email, name: row.name, role: row.role };
    req.csrf = row.csrf;
    req.tokenHash = sha(t);
    next();
  }
  // Reject cross-origin writes: Origin, when present, must match the request host.
  function originCheck(req, res, next) {
    const o = req.get('origin');
    if (o && req.method !== 'GET' && req.method !== 'HEAD') {
      let host = null;
      try { host = new URL(o).host; } catch { /* invalid */ }
      if (host !== req.host) return res.status(403).json({ error: 'Cross-origin request rejected' });
    }
    next();
  }
  return { startSession, endSession, requireAuth, originCheck };
}

// In-memory: 5 failures / 15 min per key (IP and email).
function createLimiter(max = 5, windowMs = 15 * 60000) {
  const m = new Map();
  const live = (k) => { const e = m.get(k); if (e && Date.now() - e.t > windowMs) { m.delete(k); return null; } return e; };
  return {
    blocked: (k) => (live(k)?.n || 0) >= max,
    fail(k) {
      if (m.size > 10000) for (const key of [...m.keys()]) live(key);
      const e = live(k);
      if (e) e.n++; else m.set(k, { n: 1, t: Date.now() });
    },
    clear: (k) => m.delete(k),
  };
}

// Rate-limit key for a client address: IPv4 (incl. IPv4-mapped IPv6) as is, IPv6 by its /64 after expanding "::".
function ipBucket(ip = '') {
  const v4 = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  if (v4) return v4[1];
  if (!ip.includes(':')) return ip;
  const [head, tail] = ip.split('%')[0].toLowerCase().split('::');
  const h = head ? head.split(':') : [], t = tail ? tail.split(':') : [];
  const groups = tail === undefined ? h : [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill('0'), ...t];
  return groups.slice(0, 4).map((g) => parseInt(g || '0', 16).toString(16)).join(':') + '::/64';
}

module.exports = { hashPassword, verifyPassword, fakeVerify, createAuth, createLimiter, ipBucket, newId };
