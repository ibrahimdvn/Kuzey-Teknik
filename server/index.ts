import { openDatabase } from './database.js';
import { createApp } from './app.js';

const production = process.env.NODE_ENV === 'production';
const demo = process.env.DEMO_MODE !== 'false' && !production;
const password = process.env.ADMIN_PASSWORD || (demo ? 'admin123' : '');
if (!demo && !password) throw new Error('ADMIN_PASSWORD tanımlanmalı.');
const db = openDatabase();
const app = createApp(db, { password, demo, secure: process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : production });
const port = Number(process.env.PORT || 3001);
const server = app.listen(port, '0.0.0.0', () => console.log('Kuzey Teknik API: http://localhost:' + port + (demo ? ' (demo)' : '')));
for (const signal of ['SIGTERM', 'SIGINT'] as const) process.on(signal, () => server.close(() => { db.close(); process.exit(0); }));
