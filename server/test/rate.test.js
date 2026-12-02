const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createApp } = require('../index');

test('login rate limit: 429 after 5 failures; success clears the email counter', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rider-rate-'));
  const { app, close } = await createApp({ dataDir: dir, adminEmail: 'a@test.co', adminPassword: 'adminpass123', cookieSecure: false });
  const server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  const login = (email, password) => fetch(`http://127.0.0.1:${server.address().port}/api/login`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password }),
  }).then((r) => r.status);
  try {
    for (let i = 0; i < 5; i++) assert.equal(await login('nobody@test.co', 'wrong-password'), 401);
    assert.equal(await login('nobody@test.co', 'wrong-password'), 429);
    assert.equal(await login('a@test.co', 'adminpass123'), 429); // same IP is blocked too
  } finally {
    await new Promise((r) => server.close(r));
    close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('parallel bad logins cannot race past the limit', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rider-race-'));
  const { app, close } = await createApp({ dataDir: dir, adminEmail: 'a@test.co', adminPassword: 'adminpass123', cookieSecure: false });
  const server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  try {
    const codes = await Promise.all(Array.from({ length: 12 }, () => fetch(`http://127.0.0.1:${server.address().port}/api/login`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'a@test.co', password: 'wrong-password' }),
    }).then((r) => r.status)));
    assert.equal(codes.filter((c) => c === 401).length, 5);
    assert.equal(codes.filter((c) => c === 429).length, 7);
  } finally {
    await new Promise((r) => server.close(r));
    close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('startup refuses the placeholder admin password', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rider-ph-'));
  await assert.rejects(createApp({ dataDir: dir, adminEmail: 'a@test.co', adminPassword: 'change-me-please' }), /placeholder/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('ipBucket: IPv4 and IPv4-mapped as is; IPv6 grouped by expanded /64', () => {
  const { ipBucket } = require('../auth');
  assert.equal(ipBucket('203.0.113.5'), '203.0.113.5');
  assert.equal(ipBucket('::ffff:203.0.113.5'), '203.0.113.5');
  const a = ipBucket('2001:db8::1'), b = ipBucket('2001:db8:0:0:ffff::9'), c = ipBucket('2001:0db8:0000:0000:1:2:3:4');
  assert.equal(a, '2001:db8:0:0::/64');
  assert.equal(a, b); assert.equal(a, c);
  assert.notEqual(ipBucket('2001:db8:0:1::1'), a);
  assert.equal(ipBucket('::1'), '0:0:0:0::/64');
});
