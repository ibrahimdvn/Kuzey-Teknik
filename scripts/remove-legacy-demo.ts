import { DatabaseSync } from 'node:sqlite';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const path = resolve(process.env.DB_PATH || 'data/kuzey.sqlite');
if (!existsSync(path)) throw new Error('Veritabanı bulunamadı.');
const db = new DatabaseSync(path);
db.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
try {
  const rows = db.prepare("SELECT id, technician FROM tickets WHERE contact = 'Demo kayıt'").all();
  if (!rows.length) {
    console.log('Eski demo kaydı bulunamadı.');
  } else {
    console.log('Bulunan eski demo kaydı:', rows.length);
    if (!process.argv.includes('--apply')) {
      console.log('Temizlik için --apply kullanın.');
    } else {
      const backup = path + '.before-demo-cleanup-' + Date.now() + '.sqlite';
      db.prepare('VACUUM INTO ?').run(backup);
      db.exec('BEGIN IMMEDIATE');
      try {
        for (const row of rows) {
          db.prepare('DELETE FROM notes WHERE ticketId = ?').run(row.id);
          db.prepare('DELETE FROM events WHERE ticketId = ?').run(row.id);
          db.prepare('DELETE FROM tickets WHERE id = ? AND contact = ?').run(row.id, 'Demo kayıt');
        }
        for (const name of new Set(rows.map(row => row.technician).filter((n): n is string => typeof n === 'string'))) {
          db.prepare('DELETE FROM technicians WHERE name = ? AND NOT EXISTS (SELECT 1 FROM tickets WHERE technician = ?)').run(name, name);
        }
        db.exec('COMMIT');
        console.log('Demo kayıtları temizlendi. Yedek:', backup);
      } catch (error) { db.exec('ROLLBACK'); throw error; }
    }
  }
} finally { db.close(); }
