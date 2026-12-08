import { defineConfig } from '@playwright/test';

const origin = process.env.PORTFOLIO_TEST_URL || 'http://127.0.0.1:4180';

export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  fullyParallel: false,
  workers: 2,
  reporter: 'list',
  use: {
    baseURL: origin,
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    trace: 'retain-on-failure',
  },
  webServer: process.env.PORTFOLIO_TEST_URL ? undefined : {
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4180 --strictPort',
    url: origin,
    env: { VITE_API_URL: '' },
    timeout: 60000,
    reuseExistingServer: false,
  },
});
