import { defineConfig, devices } from '@playwright/test';

const isCI = Boolean(process.env.CI);
const url = 'http://localhost:4173';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: url, locale: 'en-GB', trace: 'on-first-retry' },
  projects: [{ name: 'chromium', use: devices['Desktop Chrome'] }],
  webServer: { command: 'pnpm preview --strictPort', url, reuseExistingServer: !isCI },
});
