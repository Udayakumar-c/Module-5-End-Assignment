import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';

// Load local .env (never committed). In CI the same values come from GitHub Secrets.
dotenv.config();

const API_BASE_URL = process.env.API_BASE_URL ?? 'https://restful-booker.herokuapp.com';
const UI_BASE_URL = process.env.UI_BASE_URL ?? 'https://demo.playwright.dev';

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['junit', { outputFile: 'test-results/junit-results.xml' }],
  ],
  use: {
    trace: 'retain-on-failure',
    screenshot: 'on',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'ui',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'], baseURL: UI_BASE_URL },
    },
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: API_BASE_URL,
        extraHTTPHeaders: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
      },
    },
    {
      // Q5 debugging demo - only run on purpose via npm run q5:fail / q5:fixed
      name: 'q5-debug',
      testDir: './tests/q5-debug',
      use: { ...devices['Desktop Chrome'], baseURL: UI_BASE_URL },
    },
  ],
});
