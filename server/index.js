const express = require('express');
const path = require('node:path');
const { openDb } = require('./db');
const { hashPassword, createAuth, newId } = require('./auth');
const { createApi } = require('./api');

const ROOT = path.join(__dirname, '..');
const CSP = "default-src 'self'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'";

async function createApp({ dataDir, adminEmail, adminPassword, adminName, cookieSecure = true, trustProxy = false }) {
  const db = openDb(dataDir);
  if (!db.prepare('SELECT 1 FROM users LIMIT 1').get()) {
    if (!adminEmail || !adminPassword) { db.close(); throw new Error('No users yet: set ADMIN_EMAIL and ADMIN_PASSWORD for first run'); }
    if (adminPassword === 'change-me-please') { db.close(); throw new Error('ADMIN_PASSWORD is still the .env.example placeholder; choose a real password'); }
    if (adminPassword.length < 10) { db.close(); throw new Error('ADMIN_PASSWORD must be at least 10 characters'); }
    db.prepare('INSERT INTO users (id, email, name, role, pass_hash, created) VALUES (?,?,?,?,?,?)')
      .run(newId(), adminEmail.trim().toLowerCase(), adminName || 'Admin', 'admin', await hashPassword(adminPassword), new Date().toISOString());
  }
  const auth = createAuth(db, { cookieSecure });
  const app = express();
  app.disable('x-powered-by');
  if (trustProxy !== false && trustProxy !== '') app.set('trust proxy', trustProxy);
  app.use((req, res, next) => {
    res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'DENY', 'Content-Security-Policy': CSP });
    next();
  });
  const json6 = express.json({ limit: '6mb' });
  app.use('/api', (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); }, auth.originCheck, (req, res, next) => {
    if (req.path === '/files' || req.path === '/import') return next(); // parsed on the route, after auth
    json6(req, res, next);
  }, createApi({ db, auth }));

  app.get('/', (req, res) => res.sendFile(path.join(ROOT, 'index.html')));
  for (const d of ['css', 'js', 'assets', 'tests']) app.use('/' + d, express.static(path.join(ROOT, d), { dotfiles: 'ignore' }));

  app.use((req, res) => res.status(404).json({ error: 'Not found' }));
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const status = err.type === 'entity.too.large' ? 413 : err.type === 'entity.parse.failed' ? 400 : err.status >= 400 && err.status < 500 ? err.status : 500;
    if (status === 500) console.error(err);
    res.status(status).json({ error: status === 500 ? 'Server error' : status === 413 ? 'Request too large' : status === 400 && err.type ? 'Invalid JSON' : err.message });
  });
  return { app, db, close: () => db.close() };
}

async function main() {
  const e = process.env;
  const tp = e.TRUST_PROXY ?? '1';
  const { app, close } = await createApp({
    dataDir: e.DATA_DIR || './data', adminEmail: e.ADMIN_EMAIL, adminPassword: e.ADMIN_PASSWORD, adminName: e.ADMIN_NAME,
    cookieSecure: e.COOKIE_SECURE !== 'false', trustProxy: /^\d+$/.test(tp) ? Number(tp) : tp === 'false' ? false : tp === 'true' ? true : tp,
  });
  const server = app.listen(Number(e.PORT) || 8080, () => console.log(`Rider Builder listening on ${server.address().port}`));
  process.on('SIGTERM', () => server.close(() => { close(); process.exit(0); }));
}

if (require.main === module) main().catch((err) => { console.error(err.message); process.exit(1); });
module.exports = { createApp };
