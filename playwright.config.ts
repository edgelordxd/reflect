import { defineConfig, devices } from '@playwright/test';

/* End-to-end tests: the real app in a phone-sized browser, in mock mode (MOCK=1: fixtures, no model, no cost).
   Google Chrome is used (channel 'chrome'): it is preinstalled on GitHub's Ubuntu runners, so the screenshots taken
   there match the baselines without a browser download. */
const PORT = 3100;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  timeout: 30_000,
  expect: {
    timeout: 10_000,
    // Small antialiasing differences between machines are fine; a moved button or overlap is not.
    toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: 'disabled', caret: 'hide' },
  },
  // One baseline per screen, whatever the OS: the app is drawn the same, only fonts' antialiasing differs.
  snapshotPathTemplate: '{testDir}/__screenshots__/{testFilePath}/{arg}{ext}',
  use: {
    baseURL: `http://localhost:${PORT}`,
    // iPhone 13/14 size (390 x 844, touch), drawn by Chrome.
    ...devices['iPhone 13'],
    defaultBrowserType: 'chromium',
    channel: 'chrome',
    // Skips the first-visit intro and freezes CSS motion, so screens settle at once.
    reducedMotion: 'reduce',
    locale: 'en-US',
    timezoneId: 'Europe/Kyiv',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
    env: { MOCK: '1', NEXT_TELEMETRY_DISABLED: '1' },
  },
});
