import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';

// Locally, reuse a system Chromium if there is one; CI installs Playwright's own.
const localChromium = process.env.CI
  ? undefined
  : [process.env.PW_CHROMIUM_PATH, '/usr/bin/chromium-browser', '/usr/bin/chromium'].find(
      (p) => p && existsSync(p),
    );

const PORT = 5174;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'off',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: localChromium ? { executablePath: localChromium } : {},
      },
    },
  ],
  webServer: {
    command: `npm run dev -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
  },
});
