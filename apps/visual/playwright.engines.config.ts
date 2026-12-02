import { defineConfig, devices } from '@playwright/test'

const DOCS_PORT = 4173

const desktop = { viewport: { width: 1280, height: 900 } }

export default defineConfig({
  testDir: './tests',
  testMatch: ['engines.spec.ts'],
  outputDir: './test-results-engines',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: Number(process.env.VISUAL_WORKERS ?? (process.env.CI ? 4 : 2)),
  timeout: 60_000,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report-engines' }]],
  expect: { timeout: 15_000 },
  use: {
    locale: 'en-US',
    timezoneId: 'UTC',
    reducedMotion: 'reduce',
    trace: 'retain-on-failure'
  },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'], ...desktop } },
    {
      name: 'desktop-edge',
      use: { ...devices['Desktop Edge'], ...desktop, channel: 'msedge' }
    },
    { name: 'desktop-firefox', use: { ...devices['Desktop Firefox'], ...desktop } },
    { name: 'desktop-webkit', use: { ...devices['Desktop Safari'], ...desktop } },
    { name: 'phone-chromium', use: { ...devices['Pixel 7'] } },
    { name: 'phone-webkit', use: { ...devices['iPhone 15'] } },
    { name: 'tablet-chromium', use: { ...devices['Galaxy Tab S9'] } },
    { name: 'tablet-webkit', use: { ...devices['iPad (gen 11)'] } }
  ],
  webServer: {
    command: `node ../docs/scripts/serve.mjs`,
    env: { PORT: String(DOCS_PORT) },
    url: `http://localhost:${DOCS_PORT}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000
  }
})
