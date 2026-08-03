import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // ── Test directory ────────────────────────────────────────────────────────
  testDir: './tests/specs',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,

  // ── Timeouts ─────────────────────────────────────────────────────────────
  // This is the ceiling for the "page" fixture's own setup (real Chrome launch under Xvfb),
  // since that runs before a test body's own test.setTimeout() override can take effect —
  // 30s was tight enough that an occasional slow non-headless launch failed before any test
  // code ran at all, regardless of which spec/tag was picked.
  timeout: 60_000,
  expect: { timeout: 10_000 },

  // ── Reporters ─────────────────────────────────────────────────────────────
  // All 4 reporters run simultaneously on every `playwright test` execution
  reporter: [
    // Built-in: HTML report (open with `npm run pw:report`)
    ['html', { outputFolder: 'reports/playwright-html', open: 'never' }],

    // Built-in: JUnit XML — compatible with Jenkins, GitHub Actions, etc.
    ['junit', { outputFile: 'reports/junit/junit-report.xml' }],

    // Built-in: JSON — machine-readable full test results
    ['json', { outputFile: 'reports/json/test-results.json' }],

    // Allure — rich HTML report with trends, categories, timelines
    ['allure-playwright', {
      detail: true,
      outputFolder: 'reports/allure-results',
      suiteTitle: false,
    }],

    // Console output
    ['list'],

    // Testrix reporter
    ['./tests/reporter/testrix-reporter.ts'],
  ],

  // ── Global settings ───────────────────────────────────────────────────────
  use: {
    baseURL: process.env.BASE_URL || 'https://godavari.mp.gov.in/mphb_qa/frontend/website/',
    headless: false,
    viewport: { width: 1920, height: 1080 },
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
    actionTimeout: 30_000,
    navigationTimeout: 60_000,
  },

  // ── Projects (browsers) ───────────────────────────────────────────────────
  // ── Projects (Browsers) ───────────────────────────────────────────────────
  projects: [
    // Google Chrome
    {
      name: 'chrome',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
      },
    },

    // Microsoft Edge
    {
      name: 'edge',
      use: {
        ...devices['Desktop Edge'],
        channel: 'msedge',
      },
    },

    // Mozilla Firefox
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
      },
    },

    // Safari (WebKit)

  ],

  // ── Output folder for artifacts (screenshots, videos, traces) ─────────────
  outputDir: 'test-results/',
});
