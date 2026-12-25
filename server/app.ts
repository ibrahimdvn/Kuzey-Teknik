import express, { type Request, type Response, type NextFunction } from 'express';
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { resolve } from 'node:path';
import { canTransition, deviceTypes, priorities, statuses, type Status } from '../shared/domain.js';
import { type DB, detail, newCode } from './database.js';

const hash = (s: string) => createHash('sha256').update(s).digest('hex');
const safeEqual = (a: string, b: string) => timingSafeEqual(Buffer.from(hash(a)), Buffer.from(hash(b)));
const clean = (v: unknown, max: number) => typeof v === 'string' ? v.trim().slice(0, max + 1) : '';
const valid = (v: string, max: number, min = 2) => v.length >= min && v.length <= max;
const validContact = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ||
  (/^[+\d\s().-]+$/.test(v) && v.replace(/\D/g, '').length >= 7 && v.replace(/\D/g, '').length <= 15);
const member = (list: readonly string[], v: unknown) => typeof v === 'string' && list.includes(v);
const cookie = (req: Request) => (req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.startsWith('kt_session='))?.slice(11) || '';

export function createApp(db: DB, options: { password?: string; demo?: boolean; secure?: boolean } = {}) {
  const app = express();
  const demo = options.demo ?? false;
  const password = options.password || '';
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));
  app.use('/api', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      const origin = req.headers.origin;
      if (origin) {
        try { if (new URL(origin).host !== req.headers.host) return res.status(403).json({ error: 'Geçersiz istek kaynağı.' }); }
        catch { return res.status(403).json({ error: 'Geçersiz istek kaynağı.' }); }
      }
      if (!req.is('application/json')) return res.status(415).json({ error: 'JSON içerik gerekli.' });
    }
    next();
  });
  const attempts = new Map<string, { count: number; until: number }>();
  function limit(req: Request, res: Response, next: NextFunction) {
    const key = req.ip || 'local', now = Date.now();
    let entry = attempts.get(key);
    if (!entry || entry.until < now) { entry = { count: 0, until: now + 60000 }; attempts.set(key, entry); }
    if (++entry.count > 60) return res.status(429).json({ error: 'Çok fazla istek. Bir dakika sonra tekrar deneyin.' });
    if (attempts.size > 10000) for (const [k, e] of attempts) if (e.until < now) attempts.delete(k);
    next();
  }
  function authenticated(req: Request) {
    const token = cookie(req);
    return !!token && !!db.prepare('SELECT 1 FROM sessions WHERE tokenHash = ? AND expiresAt > ?').get(hash(token), Date.now());
  }
  function auth(req: Request, res: Response, next: NextFunction) {
    if (!authenticated(req)) return res.status(401).json({ error: 'Oturum açmanız gerekiyor.' });
    next();
  }
  function session(res: Response) {
    const token = randomBytes(32).toString('hex');
    db.prepare('DELETE FROM sessions WHERE expiresAt <= ?').run(Date.now());
    db.prepare('INSERT INTO sessions (tokenHash,expiresAt) VALUES (?,?)').run(hash(token), Date.now() + 8 * 3600000);
    res.cookie('kt_session', token, { httpOnly: true, sameSite: 'strict', secure: options.secure ?? false, maxAge: 8 * 3600000, path: '/' });
    res.json({ ok: true });
  }
  app.get('/api/session', (req, res) => res.json({ authenticated: authenticated(req), demo }));
  app.post('/api/demo-session', limit, (_req, res) => demo ? session(res) : res.sendStatus(404));
  app.post('/api/login', limit, (req, res) => {
    if (!password || typeof req.body?.password !== 'string' || !safeEqual(req.body.password, password)) return res.status(401).json({ error: 'Parola hatalı.' });
    session(res);
  });
  app.post('/api/logout', (req, res) => {
    db.prepare('DELETE FROM sessions WHERE tokenHash = ?').run(hash(cookie(req)));
    res.clearCookie('kt_session', { path: '/' }); res.json({ ok: true });
  });
  app.get('/api/tickets', auth, (_req, res) => {
    res.json(db.prepare('SELECT * FROM tickets ORDER BY createdAt DESC, id DESC').all());
  });
  app.get('/api/technicians', auth, (_req, res) => {
    res.json(db.prepare('SELECT * FROM technicians ORDER BY name').all());
  });
  app.post('/api/technicians', auth, (req, res) => {
    const name = clean(req.body?.name, 100);
    if (!valid(name, 100)) return res.status(400).json({ error: 'Geçerli bir teknisyen adı girin.' });
    if (db.prepare('SELECT id FROM technicians WHERE name = ?').get(name)) return res.status(409).json({ error: 'Bu isimde bir teknisyen zaten var.' });
    const id = Number(db.prepare('INSERT INTO technicians (name,active) VALUES (?,1)').run(name).lastInsertRowid);
    res.status(201).json({ id, name, active: 1 });
  });
  app.patch('/api/technicians/:id', auth, (req, res) => {
    if (typeof req.body?.active !== 'boolean') return res.status(400).json({ error: 'Geçerli bir çalışma durumu seçin.' });
    const id = Number(req.params.id);
    const technician = db.prepare('SELECT * FROM technicians WHERE id = ?').get(id);
    if (!technician) return res.status(404).json({ error: 'Teknisyen bulunamadı.' });
    db.prepare('UPDATE technicians SET active = ? WHERE id = ?').run(req.body.active ? 1 : 0, id);
    res.json({ ...technician, active: req.body.active ? 1 : 0 });
  });
  app.get('/api/tickets/:id', auth, (req, res) => {
    const ticket = detail(db, Number(req.params.id));
    return ticket ? res.json(ticket) : res.status(404).json({ error: 'Kayıt bulunamadı.' });
  });
  app.post('/api/tickets', limit, (req, res) => {
    const b = req.body || {};
    const customer = clean(b.customer, 100), contact = clean(b.contact, 120), brand = clean(b.brand, 60);
    const model = clean(b.model, 100), serial = clean(b.serial, 100), description = clean(b.description, 2000);
    if (!valid(customer, 100) || !valid(contact, 120, 5) || !valid(brand, 60) || !valid(model, 100) ||
        !valid(serial, 100) || !valid(description, 2000, 10) || !member(deviceTypes, b.deviceType))
      return res.status(400).json({ error: 'Tüm alanları geçerli bilgilerle doldurun. Arıza açıklaması en az 10 karakter olmalı.' });
    if (!validContact(contact)) return res.status(400).json({ error: 'Geçerli bir telefon numarası veya e-posta adresi girin.' });
    const priority = authenticated(req) && member(priorities, b.priority) ? b.priority : 'Orta';
    const code = newCode(), now = new Date().toISOString();
    const id = Number(db.prepare('INSERT INTO tickets (code,customer,contact,deviceType,brand,model,serial,description,status,priority,technician,partsCost,laborCost,createdAt,updatedAt) VALUES (?,?,?,?,?,?,?,?,?,?,NULL,0,0,?,?)')
      .run(code, customer, contact, b.deviceType, brand, model, serial, description, 'Açık', priority, now, now).lastInsertRowid);
    db.prepare('INSERT INTO events (ticketId,actor,message,createdAt) VALUES (?,?,?,?)').run(id, 'Servis masası', 'Servis kaydı oluşturuldu', now);
    res.status(201).json({ id, code });
  });
  app.post('/api/track', limit, (req, res) => {
    const code = clean(req.body?.code, 40).toUpperCase();
    const row = db.prepare('SELECT id FROM tickets WHERE code = ?').get(code);
    const ticket = row && detail(db, Number(row.id));
    if (!ticket) return res.status(404).json({ error: 'Bu takip koduyla eşleşen kayıt bulunamadı. Kodu kontrol edin.' });
    const { deviceType, brand, model, status, partsCost, laborCost, createdAt, updatedAt, notes } = ticket;
    res.json({ code, deviceType, brand, model, status, partsCost, laborCost, createdAt, updatedAt, notes: notes.filter(n => n.visibility === 'public').map(({ id, author, body, createdAt }) => ({ id, author, body, createdAt })) });
  });
  app.patch('/api/tickets/:id', auth, (req, res) => {
    const ticket = detail(db, Number(req.params.id));
    if (!ticket) return res.status(404).json({ error: 'Kayıt bulunamadı.' });
    const b = req.body || {};
    if (!member(statuses, b.status) || !member(priorities, b.priority) ||
        !(b.technician === null || (typeof b.technician === 'string' && !!db.prepare('SELECT id FROM technicians WHERE name = ? AND (active = 1 OR name = ?)').get(b.technician, ticket.technician))) ||
        ![b.partsCost, b.laborCost].every(v => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 10000000))
      return res.status(400).json({ error: 'Durum, teknisyen ve maliyet alanlarını kontrol edin.' });
    if (!canTransition(ticket.status, b.status as Status)) return res.status(409).json({ error: 'Durumlar sırayla ilerletilmelidir.' });
    const now = new Date().toISOString();
    db.prepare('UPDATE tickets SET status=?,priority=?,technician=?,partsCost=?,laborCost=?,updatedAt=? WHERE id=?')
      .run(b.status, b.priority, b.technician, b.partsCost, b.laborCost, now, ticket.id);
    const changes = [
      ticket.status !== b.status && 'Durum: ' + b.status,
      ticket.priority !== b.priority && 'Öncelik: ' + b.priority,
      ticket.technician !== b.technician && 'Teknisyen: ' + (b.technician || 'Atanmadı'),
      (ticket.partsCost !== b.partsCost || ticket.laborCost !== b.laborCost) && 'Maliyet güncellendi',
    ].filter(Boolean);
    if (changes.length) db.prepare('INSERT INTO events (ticketId,actor,message,createdAt) VALUES (?,?,?,?)').run(ticket.id, 'Servis masası', changes.join(' · '), now);
    res.json(detail(db, ticket.id));
  });
  app.post('/api/tickets/:id/notes', auth, (req, res) => {
    const ticket = detail(db, Number(req.params.id));
    if (!ticket) return res.status(404).json({ error: 'Kayıt bulunamadı.' });
    const body = clean(req.body?.body, 2000), visibility = req.body?.visibility;
    if (!valid(body, 2000, 3) || !member(['public', 'internal'], visibility)) return res.status(400).json({ error: 'Not en az 3 karakter olmalı ve görünürlük seçilmeli.' });
    const now = new Date().toISOString();
    db.prepare('INSERT INTO notes (ticketId,author,body,visibility,createdAt) VALUES (?,?,?,?,?)').run(ticket.id, ticket.technician || 'Servis masası', body, visibility, now);
    db.prepare('UPDATE tickets SET updatedAt=? WHERE id=?').run(now, ticket.id);
    res.status(201).json(detail(db, ticket.id));
  });
  app.delete('/api/tickets/:id', auth, (req, res) => {
    const ticket = detail(db, Number(req.params.id));
    if (!ticket) return res.status(404).json({ error: 'Kayıt bulunamadı.' });
    db.prepare('DELETE FROM notes WHERE ticketId = ?').run(ticket.id);
    db.prepare('DELETE FROM events WHERE ticketId = ?').run(ticket.id);
    db.prepare('DELETE FROM tickets WHERE id = ?').run(ticket.id);
    res.json({ ok: true });
  });
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Uç nokta bulunamadı.' }));
  app.use(express.static(resolve('dist')));
  app.get('/{*path}', (_req, res) => res.sendFile(resolve('dist/index.html')));
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    if ('type' in err && err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Geçersiz JSON.' });
    console.error(err); res.status(500).json({ error: 'İşlem tamamlanamadı.' });
  });
  return app;
}
