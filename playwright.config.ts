import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end checks. Run `npm run build` once, then `npm run test:e2e`.
 * The suite starts the production server itself on port 3100 (or reuses one that is already running there).
 * Point it at another build with E2E_BASE_URL, for example a staging address.
 * First time on a machine: `npx playwright install chromium`.
 */
const port = Number(process.env.E2E_PORT ?? 3100);
const baseURL = process.env.E2E_BASE_URL ?? `http://localhost:${port}`;

export default defineConfig({
  testDir: './tests',
  timeout: 45_000,
  expect: { timeout: 8_000 },
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    // Optional: use a Chromium that is already installed instead of Playwright's own download
    launchOptions: { executablePath: process.env.PW_CHROMIUM_PATH || undefined },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: `npm run start -- -p ${port}`,
        url: baseURL,
        reuseExistingServer: true,
        timeout: 120_000,
      },
});
