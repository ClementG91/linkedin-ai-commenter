import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false, // Run tests sequentially for better visibility
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: 1, // One test at a time for visual debugging
  reporter: [
    ['html'],
    ['list'] // Show test progress in terminal
  ],
  use: {
    trace: 'on-first-retry',
    screenshot: 'on',
    video: 'on'
  },

  projects: [
    {
      name: 'build-validation',
      testMatch: '**/build-validation.spec.ts',
      use: {
        ...devices['Desktop Chrome']
      }
    },
    {
      name: 'functional',
      testMatch: '**/functional.spec.ts',
      timeout: 60000, // 60s timeout for API tests
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 400, height: 600 } // Popup-like dimensions
      }
    }
  ]
});
