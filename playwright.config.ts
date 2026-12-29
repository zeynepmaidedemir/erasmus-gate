import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:4620', channel: process.env.PW_CHANNEL },
  webServer: { command: 'npm run build && npm run preview', url: 'http://localhost:4620', timeout: 120_000 },
});
