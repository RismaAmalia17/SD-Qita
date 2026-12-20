import { defineConfig } from 'cypress';

const baseUrl = process.env.CYPRESS_BASE_URL || 'http://localhost:5173';
const apiBase = process.env.CYPRESS_API_URL || (process.env.CYPRESS_BASE_URL ? `${baseUrl.replace(/\/+$/, '')}/api` : 'http://127.0.0.1:5000/api');

export default defineConfig({
  e2e: {
    baseUrl,
    env: {
      API_BASE: apiBase,
    },
    viewportWidth: 1366,
    viewportHeight: 768,
    defaultCommandTimeout: 10000,
    requestTimeout: 15000,
    screenshotOnRunFailure: true,
    video: true,
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    setupNodeEvents(on, config) {
      return config;
    },
  },
});
