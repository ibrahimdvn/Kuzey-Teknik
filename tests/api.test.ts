import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import { openDatabase } from '../server/database.js';
import { createApp } from '../server/app.js';
import { canTransition } from '../shared/domain.js';

test('durum geçişleri yalnızca bir sonraki aşamaya izin verir', () => {
  assert.equal(canTransition('Açık', 'İnceleniyor'), true);
  assert.equal(canTransition('Açık', 'Onarıldı'), false);
  assert.equal(canTransition('Teslim Edildi', 'Açık'), false);
});

test('servis kaydı, yetkilendirme, not görünürlüğü ve takip', async () => {
  const db = openDatabase(':memory:');
  const server = createApp(db, { password: 'test-password' }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + (server.address() as AddressInfo).port + '/api';
  let cookie = '';
  async function request(path: string, method = 'GET', body?: unknown, authorized = true) {
    return fetch(base + path, { method, headers: {
      ...(method !== 'GET' ? { 'Content-Type': 'application/json' } : {}),
      ...(authorized && cookie ? { Cookie: cookie } : {}),
    }, ...(method !== 'GET' ? { body: JSON.stringify(body ?? {}) } : {}) });
  }
  try {
    assert.equal((await request('/tickets')).status, 401);
    assert.equal((await request('/demo-session', 'POST')).status, 404);
    assert.equal((await request('/login', 'POST', { password: 'wrong' })).status, 401);
    const login = await request('/login', 'POST', { password: 'test-password' });
    assert.equal(login.status, 200);
    cookie = login.headers.get('set-cookie')!.split(';')[0];
    const technicianResponse = await request('/technicians', 'POST', { name: 'Emre Yılmaz' });
    assert.equal(technicianResponse.status, 201);
    const technician = await technicianResponse.json() as { id: number };
    assert.equal((await request('/technicians', 'POST', { name: 'Emre Yılmaz' })).status, 409);
    assert.equal((await request('/tickets', 'POST', {})).status, 400);
    assert.equal((await request('/tickets', 'POST', {
      customer: 'Ada Kaya', contact: 'geçersiz', deviceType: 'Telefon', brand: 'Apple',
      model: 'iPhone 13', serial: 'ABC123', description: 'Şarj bağlantısı çalışmıyor.',
    })).status, 400);
    const created = await request('/tickets', 'POST', {
      customer: 'Ada Kaya', contact: 'ada@example.com', deviceType: 'Dizüstü Bilgisayar',
      brand: 'Lenovo', model: 'ThinkPad T14', serial: 'ABC123',
      description: 'USB-C bağlantısından şarj olmuyor.',
    }, false);
    assert.equal(created.status, 201);
    const { id, code } = await created.json() as { id: number; code: string };
    assert.match(code, /^KT-(?:[A-F0-9]{4}-){3}[A-F0-9]{4}$/);
    const update = { status: 'İnceleniyor', priority: 'Kritik', technician: 'Emre Yılmaz', partsCost: 1200, laborCost: 500 };
    assert.equal((await request('/tickets/' + id, 'PATCH', { ...update, status: 'Teslim Edildi' })).status, 409);
    assert.equal((await request('/tickets/' + id, 'PATCH', { ...update, partsCost: -1 })).status, 400);
    assert.equal((await request('/tickets/' + id, 'PATCH', update)).status, 200);
    assert.equal((await request('/technicians/' + technician.id, 'PATCH', { active: false })).status, 200);
    assert.equal((await request('/tickets/' + id, 'PATCH', update)).status, 200);
    assert.equal((await request('/tickets/' + id + '/notes', 'POST', { body: 'Güç hattı inceleniyor.', visibility: 'public' })).status, 201);
    assert.equal((await request('/tickets/' + id + '/notes', 'POST', { body: 'İç operasyon notu.', visibility: 'internal' })).status, 201);
    const tracking = await request('/track', 'POST', { code }, false);
    const publicData = await tracking.json() as Record<string, unknown>;
    assert.equal(publicData.status, 'İnceleniyor');
    assert.equal(publicData.partsCost, 1200);
    assert.equal((publicData.notes as unknown[]).length, 1);
    assert.equal('contact' in publicData, false);
    assert.equal('serial' in publicData, false);
    assert.equal((await request('/track', 'POST', { code: 'YOK' }, false)).status, 404);
    assert.equal((await request('/logout', 'POST')).status, 200);
    assert.equal((await request('/tickets')).status, 401);
  } finally {
    await new Promise<void>((resolve, reject) => server.close(e => e ? reject(e) : resolve()));
    db.close();
  }
});

test('yeni veritabanı kayıt ve teknisyen içermeden başlar', () => {
  const db = openDatabase(':memory:');
  try {
    assert.equal(Number(db.prepare('SELECT count(*) AS n FROM tickets').get()!.n), 0);
    assert.equal(Number(db.prepare('SELECT count(*) AS n FROM technicians').get()!.n), 0);
  } finally { db.close(); }
});
