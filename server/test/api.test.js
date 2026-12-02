const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createApp } = require('../index');

const ADMIN = { email: 'admin@test.co', password: 'adminpass123' };
let inst, server, base, dir;

before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rider-test-'));
  inst = await createApp({ dataDir: dir, adminEmail: ADMIN.email, adminPassword: ADMIN.password, cookieSecure: false });
  await new Promise((r) => { server = inst.app.listen(0, '127.0.0.1', r); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  await new Promise((r) => server.close(r));
  inst.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

// Minimal cookie-carrying client.
function client() {
  const c = { cookie: '', csrf: '' };
  c.req = async (method, url, body, headers = {}) => {
    const h = { ...headers };
    if (c.cookie) h.cookie = c.cookie;
    if (c.csrf && method !== 'GET' && !('x-csrf-token' in h)) h['x-csrf-token'] = c.csrf;
    let payload = body;
    if (body !== undefined && !Buffer.isBuffer(body)) { payload = JSON.stringify(body); h['content-type'] ||= 'application/json'; }
    const res = await fetch(base + url, { method, headers: h, body: payload });
    const set = res.headers.getSetCookie().find((s) => s.startsWith('rid='));
    if (set) c.cookie = set.split(';')[0] === 'rid=' ? '' : set.split(';')[0];
    const type = res.headers.get('content-type') || '';
    const out = type.includes('json') ? await res.json() : Buffer.from(await res.arrayBuffer());
    return { status: res.status, body: out, headers: res.headers, setCookie: set };
  };
  c.login = async (email, password) => {
    const r = await c.req('POST', '/api/login', { email, password });
    if (r.status === 200) c.csrf = r.body.csrf;
    return r;
  };
  return c;
}
async function loggedIn(email, password) { const c = client(); const r = await c.login(email, password); assert.equal(r.status, 200); return c; }
async function mkUser(admin, email, role) {
  const r = await admin.req('POST', '/api/users', { email, name: role, role, password: 'password-' + role });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  return { id: r.body.id, email, password: 'password-' + role };
}

test('health', async () => {
  const r = await client().req('GET', '/api/health');
  assert.deepEqual(r.body, { ok: true });
  assert.equal(r.headers.get('x-powered-by'), null);
  assert.equal(r.headers.get('x-frame-options'), 'DENY');
  assert.match(r.headers.get('content-security-policy'), /frame-ancestors 'none'/);
});

test('login ok sets hardened cookie; bad password fails', async () => {
  const c = client();
  const r = await c.login(ADMIN.email, ADMIN.password);
  assert.equal(r.status, 200);
  assert.equal(r.body.user.role, 'admin');
  assert.match(r.setCookie, /HttpOnly/);
  assert.match(r.setCookie, /SameSite=Lax/);
  assert.equal((await client().login(ADMIN.email, 'wrong-password')).status, 401);
});

test('me requires auth', async () => {
  assert.equal((await client().req('GET', '/api/me')).status, 401);
  const a = await loggedIn(ADMIN.email, ADMIN.password);
  assert.equal((await a.req('GET', '/api/me')).body.user.email, ADMIN.email);
});

test('CSRF: missing or wrong token and foreign origin are 403', async () => {
  const a = await loggedIn(ADMIN.email, ADMIN.password);
  assert.equal((await a.req('POST', '/api/gigs', { data: {} }, { 'x-csrf-token': '' })).status, 403);
  assert.equal((await a.req('POST', '/api/gigs', { data: {} }, { 'x-csrf-token': 'nope' })).status, 403);
  assert.equal((await a.req('POST', '/api/gigs', { data: {} }, { origin: 'http://evil.example' })).status, 403);
  assert.equal((await a.req('POST', '/api/gigs', { data: {} }, { origin: base })).status, 200);
});

test('logout invalidates the cookie', async () => {
  const a = await loggedIn(ADMIN.email, ADMIN.password);
  const old = a.cookie;
  assert.equal((await a.req('POST', '/api/logout', {})).status, 200);
  const r = await client().req('GET', '/api/me', undefined, { cookie: old });
  assert.equal(r.status, 401);
});

test('password change: new works, old fails, other sessions end', async () => {
  const admin = await loggedIn(ADMIN.email, ADMIN.password);
  const u = await mkUser(admin, 'pw@test.co', 'editor');
  const s1 = await loggedIn(u.email, u.password), s2 = await loggedIn(u.email, u.password);
  assert.equal((await s1.req('POST', '/api/me/password', { current: 'bad-current-pw', next: 'newpassword123' })).status, 403);
  assert.equal((await s1.req('POST', '/api/me/password', { current: u.password, next: 'short' })).status, 400);
  assert.equal((await s1.req('POST', '/api/me/password', { current: u.password, next: 'newpassword123' })).status, 200);
  assert.equal((await s1.req('GET', '/api/me')).status, 200);
  assert.equal((await s2.req('GET', '/api/me')).status, 401);
  assert.equal((await client().login(u.email, u.password)).status, 401);
  assert.equal((await client().login(u.email, 'newpassword123')).status, 200);
});

test('users: admin manages, others forbidden, duplicate email 409', async () => {
  const admin = await loggedIn(ADMIN.email, ADMIN.password);
  const ed = await mkUser(admin, 'u-ed@test.co', 'editor');
  assert.equal((await admin.req('POST', '/api/users', { email: 'U-ED@test.co', name: 'x', role: 'editor', password: 'password-editor' })).status, 409);
  assert.equal((await admin.req('POST', '/api/users', { email: 'bad', name: 'x', role: 'editor', password: 'password-editor' })).status, 400);
  assert.equal((await admin.req('GET', '/api/users')).body.length >= 2, true);
  const e = await loggedIn(ed.email, ed.password);
  assert.equal((await e.req('GET', '/api/users')).status, 403);
  assert.equal((await e.req('PUT', '/api/inventory', { items: [] })).status, 403);
  assert.equal((await admin.req('PUT', '/api/inventory', { items: [{ a: 1 }] })).status, 200);
  assert.deepEqual((await e.req('GET', '/api/inventory')).body, { items: [{ a: 1 }] });
  assert.equal((await admin.req('DELETE', '/api/users/' + (await admin.req('GET', '/api/me')).body.user.id)).status, 400);
});

test('gig permissions, sharing, versions', async () => {
  const admin = await loggedIn(ADMIN.email, ADMIN.password);
  const ed1 = await mkUser(admin, 'ed1@test.co', 'editor');
  const ed2 = await mkUser(admin, 'ed2@test.co', 'editor');
  const vw = await mkUser(admin, 'vw@test.co', 'viewer');
  const viewer = await loggedIn(vw.email, vw.password);
  assert.equal((await viewer.req('POST', '/api/gigs', { data: {} })).status, 403);
  assert.equal((await viewer.req('POST', '/api/import', { format: 'rider-builder', gig: {} })).status, 403);

  const e1 = await loggedIn(ed1.email, ed1.password), e2 = await loggedIn(ed2.email, ed2.password);
  const made = await e1.req('POST', '/api/gigs', { data: { info: { project: 'Show', artist: 'Band', date: '2026-01-02' }, invoice: { number: 'INV-1' } } });
  assert.equal(made.status, 200);
  const id = made.body.id;
  assert.equal(made.body.data.id, id);

  assert.ok([403, 404].includes((await e2.req('GET', `/api/gigs/${id}`)).status));
  assert.equal((await e2.req('GET', '/api/gigs')).body.length, 0);
  const list = (await e1.req('GET', '/api/gigs')).body;
  assert.deepEqual([list[0].name, list[0].artist, list[0].date, list[0].invoiceNumber, list[0].access], ['Show', 'Band', '2026-01-02', 'INV-1', 'owner']);
  assert.equal((await e2.req('POST', `/api/gigs/${id}/shares`, { email: ed1.email, role: 'viewer' })).status, 404);

  // share as viewer
  assert.equal((await e1.req('POST', `/api/gigs/${id}/shares`, { email: vw.email, role: 'viewer' })).status, 200);
  assert.equal((await viewer.req('GET', `/api/gigs/${id}`)).body.access, 'viewer');
  assert.equal((await viewer.req('GET', `/api/gigs/${id}/export`)).body.format, 'rider-builder');
  assert.equal((await viewer.req('PUT', `/api/gigs/${id}`, { data: {}, version: 1 })).status, 403);
  assert.equal((await viewer.req('DELETE', `/api/gigs/${id}`)).status, 403);
  assert.equal((await viewer.req('GET', `/api/gigs/${id}/shares`)).status, 403);
  assert.equal((await viewer.req('POST', `/api/gigs/${id}/shares`, { email: ed2.email, role: 'editor' })).status, 403);
  assert.equal((await viewer.req('POST', `/api/files?gig=${id}`, Buffer.from('x'), { 'content-type': 'text/plain' })).status, 403);
  assert.equal((await viewer.req('POST', `/api/gigs/${id}/duplicate`, {})).status, 403);

  // a viewer-role user shared as editor is still capped at viewer
  assert.equal((await e1.req('POST', `/api/gigs/${id}/shares`, { email: vw.email, role: 'editor' })).status, 200);
  assert.equal((await viewer.req('PUT', `/api/gigs/${id}`, { data: {}, version: 1 })).status, 403);

  // share as editor
  assert.equal((await e1.req('POST', `/api/gigs/${id}/shares`, { email: ed2.email, role: 'editor' })).status, 200);
  const put = await e2.req('PUT', `/api/gigs/${id}`, { data: { info: { project: 'Edited' }, id: 'hacked' }, version: 1 });
  assert.equal(put.status, 200);
  assert.equal(put.body.version, 2);
  const got = (await e2.req('GET', `/api/gigs/${id}`)).body;
  assert.equal(got.data.id, id);
  assert.equal(got.data.info.project, 'Edited');
  assert.equal((await e2.req('DELETE', `/api/gigs/${id}`)).status, 403);

  // stale version
  assert.equal((await e1.req('PUT', `/api/gigs/${id}`, { data: {}, version: 1 })).status, 409);
  assert.equal((await e1.req('PUT', `/api/gigs/${id}`, { data: {}, version: 2 })).status, 200);

  // admin sees all; owner can delete
  assert.equal((await admin.req('GET', `/api/gigs/${id}`)).body.access, 'admin');
  assert.equal((await e1.req('DELETE', `/api/gigs/${id}`)).status, 200);
  assert.equal((await e1.req('GET', `/api/gigs/${id}`)).status, 404);
});

test('files: upload, download, delete, permissions; duplicate copies files', async () => {
  const admin = await loggedIn(ADMIN.email, ADMIN.password);
  const a = await mkUser(admin, 'fa@test.co', 'editor'), b = await mkUser(admin, 'fb@test.co', 'editor'), v = await mkUser(admin, 'fv@test.co', 'viewer');
  const ea = await loggedIn(a.email, a.password), eb = await loggedIn(b.email, b.password), vv = await loggedIn(v.email, v.password);
  const id = (await ea.req('POST', '/api/gigs', { data: { info: { project: 'F' } } })).body.id;
  const up = await ea.req('POST', `/api/files?gig=${id}`, Buffer.from('hello'), { 'content-type': 'text/plain', 'x-filename': encodeURIComponent('hi there.txt') });
  assert.equal(up.status, 200);
  const fid = up.body.id;
  assert.equal((await ea.req('POST', `/api/files?gig=${id}`, Buffer.from('x'), { 'x-filename': 'a'.repeat(300) })).status, 400);
  assert.equal((await eb.req('POST', `/api/files?gig=${id}`, Buffer.from('x'))).status, 404);

  const dl = await ea.req('GET', `/api/files/${fid}`);
  assert.equal(dl.body.toString(), 'hello');
  assert.match(dl.headers.get('content-type'), /^text\/plain/);
  assert.equal(dl.headers.get('x-content-type-options'), 'nosniff');
  assert.ok([403, 404].includes((await eb.req('GET', `/api/files/${fid}`)).status));

  await ea.req('POST', `/api/gigs/${id}/shares`, { email: v.email, role: 'viewer' });
  assert.equal((await vv.req('GET', `/api/files/${fid}`)).status, 200);
  assert.equal((await vv.req('DELETE', `/api/files/${fid}`)).status, 403);

  // duplicate with a file reference
  const g = (await ea.req('GET', `/api/gigs/${id}`)).body;
  await ea.req('PUT', `/api/gigs/${id}`, { data: { ...g.data, info: { project: 'F', logoFileId: fid } }, version: g.version });
  const dup = await ea.req('POST', `/api/gigs/${id}/duplicate`, {});
  assert.equal(dup.status, 200);
  const copy = (await ea.req('GET', `/api/gigs/${dup.body.id}`)).body;
  assert.equal(copy.data.info.project, 'F (copy)');
  assert.notEqual(copy.data.info.logoFileId, fid);
  assert.equal((await ea.req('GET', `/api/files/${copy.data.info.logoFileId}`)).body.toString(), 'hello');

  assert.equal((await ea.req('DELETE', `/api/files/${fid}`)).status, 200);
  assert.equal((await ea.req('GET', `/api/files/${fid}`)).status, 404);
});

test('import/export round-trip with an embedded file', async () => {
  const admin = await loggedIn(ADMIN.email, ADMIN.password);
  const png = Buffer.from('89504e470d0a1a0a', 'hex');
  const backup = {
    format: 'rider-builder', version: 1,
    gig: { id: 'old1', info: { project: 'Imported', logoFileId: 'oldfile1' }, patch: { diagramFileId: 'oldfile1' } },
    files: { oldfile1: { name: 'logo.png', data: `data:image/png;base64,${png.toString('base64')}` } },
  };
  assert.equal((await admin.req('POST', '/api/import', { format: 'nope', gig: {} })).status, 400);
  const imp = await admin.req('POST', '/api/import', backup);
  assert.equal(imp.status, 200);
  const g = (await admin.req('GET', `/api/gigs/${imp.body.id}`)).body;
  assert.equal(g.access, 'owner');
  assert.equal(g.data.id, imp.body.id);
  assert.notEqual(g.data.info.logoFileId, 'oldfile1');
  assert.equal(g.data.info.logoFileId, g.data.patch.diagramFileId);
  const f = await admin.req('GET', `/api/files/${g.data.info.logoFileId}`);
  assert.deepEqual(f.body, png);
  assert.equal(f.headers.get('content-type'), 'image/png');

  const exp = (await admin.req('GET', `/api/gigs/${imp.body.id}/export`)).body;
  assert.equal(exp.format, 'rider-builder');
  assert.equal(exp.files[g.data.info.logoFileId].name, 'logo.png');
  assert.equal(exp.files[g.data.info.logoFileId].data, backup.files.oldfile1.data);
});

test('served SVG/HTML is not served as an inline renderable type', async () => {
  const admin = await loggedIn(ADMIN.email, ADMIN.password);
  const id = (await admin.req('POST', '/api/gigs', { data: {} })).body.id;
  for (const type of ['image/svg+xml', 'text/html']) {
    const fid = (await admin.req('POST', `/api/files?gig=${id}`, Buffer.from('<svg onload=alert(1)/>'), { 'content-type': type, 'x-filename': encodeURIComponent('x"\r\n.svg') })).body.id;
    const r = await admin.req('GET', `/api/files/${fid}`);
    assert.equal(r.headers.get('content-type'), 'application/octet-stream');
    assert.match(r.headers.get('content-disposition'), /^attachment/);
    assert.doesNotMatch(r.headers.get('content-disposition'), /[\r\n]/);
  }
});

test('static: serves the app, not server files', async () => {
  const c = client();
  assert.equal((await c.req('GET', '/')).status, 200);
  assert.equal((await c.req('GET', '/js/core.js')).status, 200);
  for (const p of ['/server/index.js', '/package.json', '/package-lock.json', '/data/rider.db', '/.env', '/node_modules/express/package.json']) {
    assert.equal((await c.req('GET', p)).status, 404, p);
  }
});

test('bad JSON and unknown route return JSON errors', async () => {
  const a = await loggedIn(ADMIN.email, ADMIN.password);
  const r = await a.req('POST', '/api/gigs', undefined, { 'content-type': 'application/json' });
  assert.ok(r.status === 400);
  assert.equal((await a.req('GET', '/api/nothing')).status, 404);
});

test('hardening: admin role guards, import auth/validation, long passwords, no-store', async () => {
  const admin = await loggedIn(ADMIN.email, ADMIN.password);
  const me = (await admin.req('GET', '/api/me')).body.user.id;
  const r1 = await admin.req('PATCH', '/api/users/' + me, { role: 'editor' });
  assert.equal(r1.status, 400);
  assert.equal(r1.body.error, "Can't change your own role");
  const a2 = await mkUser(admin, 'admin2@test.co', 'admin');
  const second = await loggedIn(a2.email, a2.password);
  assert.equal((await second.req('PATCH', '/api/users/' + me, { role: 'editor' })).status, 200); // demote original; a2 is last admin
  assert.equal((await second.req('PATCH', '/api/users/' + a2.id, { name: 'ok' })).status, 200);
  const e = await mkUser(second, 'e-last@test.co', 'editor');
  assert.equal((await second.req('PATCH', '/api/users/' + e.id, { role: 'admin' })).status, 200);
  assert.equal((await second.req('DELETE', '/api/users/' + e.id)).status, 200);
  assert.equal((await second.req('POST', '/api/users', { email: 'long@test.co', name: 'x', role: 'editor', password: 'x'.repeat(1025) })).status, 400);
  // import: anonymous is rejected before any parsing; malformed % is 400
  assert.equal((await client().req('POST', '/api/import', { format: 'rider-builder', gig: {} })).status, 401);
  const bad = await second.req('POST', '/api/import', { format: 'rider-builder', gig: { a: { fileId: 'f1' } }, files: { f1: { name: 'x', data: 'data:text/plain,%E0%A4%A' } } });
  assert.equal(bad.status, 400);
  assert.equal(bad.headers.get('cache-control'), 'no-store');
});

test('gig data with a malformed file id is rejected (no ../ path traversal into other API routes)', async () => {
  const a = await loggedIn(ADMIN.email, ADMIN.password);
  const bad = await a.req('POST', '/api/gigs', { data: { info: { logoFileId: '../gigs/abcdef' } } });
  assert.equal(bad.status, 400);
  const ok = await a.req('POST', '/api/gigs', { data: { info: { logoFileId: null }, lighting: { files: [{ fileId: 'abc123def' }] } } });
  assert.equal(ok.status, 200);
  const put = await a.req('PUT', `/api/gigs/${ok.body.id}`, { data: { info: { logoFileId: '../users' } }, version: ok.body.version });
  assert.equal(put.status, 400);
});
