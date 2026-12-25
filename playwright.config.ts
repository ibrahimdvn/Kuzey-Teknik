import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: {
    baseURL: 'http://localhost:5174',
    ...(process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {}),
    viewport: { width: 1440, height: 900 },
  },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5174',
    reuseExistingServer: false,
    env: { PORT: '3003', VITE_PORT: '5174', DB_PATH: ':memory:', DEMO_MODE: 'true', ADMIN_PASSWORD: '', NODE_ENV: 'development' },
    timeout: 60000,
  },
});
