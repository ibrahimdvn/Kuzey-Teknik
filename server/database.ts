import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { randomBytes } from 'node:crypto';
import type { Ticket, TicketDetail } from '../shared/domain.js';

export function newCode() {
  return 'KT-' + randomBytes(8).toString('hex').toUpperCase().match(/.{4}/g)!.join('-');
}
export function openDatabase(path = process.env.DB_PATH || 'data/kuzey.sqlite') {
  if (path !== ':memory:') mkdirSync(dirname(resolve(path)), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS tickets (
      id INTEGER PRIMARY KEY, code TEXT NOT NULL UNIQUE, customer TEXT NOT NULL,
      contact TEXT NOT NULL, deviceType TEXT NOT NULL, brand TEXT NOT NULL, model TEXT NOT NULL,
      serial TEXT NOT NULL, description TEXT NOT NULL, status TEXT NOT NULL,
      priority TEXT NOT NULL, technician TEXT, partsCost REAL NOT NULL DEFAULT 0,
      laborCost REAL NOT NULL DEFAULT 0, createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY, ticketId INTEGER NOT NULL REFERENCES tickets(id),
      author TEXT NOT NULL, body TEXT NOT NULL, visibility TEXT NOT NULL, createdAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY, ticketId INTEGER NOT NULL REFERENCES tickets(id),
      actor TEXT NOT NULL, message TEXT NOT NULL, createdAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (tokenHash TEXT PRIMARY KEY, expiresAt INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS technicians (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE, active INTEGER NOT NULL DEFAULT 1
    );
    INSERT OR IGNORE INTO technicians (name, active)
      SELECT DISTINCT technician, 1 FROM tickets WHERE technician IS NOT NULL AND technician <> '';
  `);
  return db;
}
export type DB = ReturnType<typeof openDatabase>;
export function detail(db: DB, id: number): TicketDetail | undefined {
  const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(id) as unknown as Ticket | undefined;
  if (!ticket) return undefined;
  return { ...ticket,
    notes: db.prepare('SELECT * FROM notes WHERE ticketId = ? ORDER BY createdAt DESC, id DESC').all(id) as unknown as TicketDetail['notes'],
    events: db.prepare('SELECT * FROM events WHERE ticketId = ? ORDER BY createdAt DESC, id DESC').all(id) as unknown as TicketDetail['events'],
  };
}
