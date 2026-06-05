/**
 * Playwright Configuration for API Automation Framework.
 *
 * Configures:
 * - Test directory and matching patterns
 * - Base URL from environment configuration
 * - Allure reporter integration
 * - Parallel execution settings
 * - Retry and timeout settings
 *
 * Environment is selected via TEST_ENV variable (dev, qa, uat, prod).
 * Defaults to 'dev' if not specified.
 */

import { defineConfig } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

// Resolve environment and load .env file
const testEnv = process.env['TEST_ENV'] || 'dev';
dotenv.config({ path: path.resolve(__dirname, `.env.${testEnv}`) });

export default defineConfig({
  /* Test directory */
  testDir: './tests',

  /* Test file matching pattern */
  testMatch: '**/*.spec.ts',

  /* Run tests in parallel */
  fullyParallel: true,

  /* Fail the build on CI if test.only is left in source code */
  forbidOnly: !!process.env['CI'],

  /* Retry failed tests */
  retries: parseInt(process.env['RETRY_COUNT'] || '1', 10),

  /* Number of parallel workers */
  workers: parseInt(process.env['WORKERS'] || '4', 10),

  /* Reporter configuration */
  reporter: [
    ['list'],
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        environmentInfo: {
          Environment: testEnv.toUpperCase(),
          BaseURL: process.env['BASE_URL'] || 'NOT_SET',
          NodeVersion: process.version,
          OS: process.platform,
        },
      },
    ],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],

  /* Shared settings for all tests */
  use: {
    /* Base URL for API requests */
    baseURL: process.env['BASE_URL'] || 'https://jsonplaceholder.typicode.com',

    /* Default HTTP headers */
    extraHTTPHeaders: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },

    /* Ignore HTTPS errors (useful for self-signed certs in non-prod) */
    ignoreHTTPSErrors: testEnv !== 'prod',

    /* Trace on first retry */
    trace: 'on-first-retry',
  },

  /* Global timeout for each test */
  timeout: parseInt(process.env['DEFAULT_TIMEOUT'] || '30000', 10),

  /* Expect timeout */
  expect: {
    timeout: 10000,
  },

  /* Projects for different test suites */
  projects: [
    {
      name: 'smoke',
      testMatch: '**/smoke/**/*.spec.ts',
      retries: 0,
    },
    {
      name: 'regression',
      testMatch: '**/regression/**/*.spec.ts',
      retries: parseInt(process.env['RETRY_COUNT'] || '1', 10),
    },
  ],
});
