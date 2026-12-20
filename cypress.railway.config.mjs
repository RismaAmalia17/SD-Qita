import { defineConfig } from 'cypress';
import fs from 'fs';
import path from 'path';

const railwayUrl = 'https://sd-qita-production.up.railway.app';
const reportDir = path.resolve('cypress/reports');
const jsonlPath = path.join(reportDir, 'railway_cypress_results.jsonl');

export default defineConfig({
  e2e: {
    baseUrl: railwayUrl,
    env: {
      API_BASE: `${railwayUrl}/api`,
    },
    viewportWidth: 1366,
    viewportHeight: 768,
    defaultCommandTimeout: 12000,
    requestTimeout: 20000,
    pageLoadTimeout: 90000,
    screenshotOnRunFailure: true,
    screenshotsFolder: 'cypress/screenshots_railway',
    videosFolder: 'cypress/videos_railway',
    trashAssetsBeforeRuns: false,
    video: true,
    supportFile: 'cypress/support/e2e_railway.js',
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    setupNodeEvents(on, config) {
      fs.mkdirSync(reportDir, { recursive: true });
      on('after:spec', (spec, results) => {
        if (!results) return;
        const entry = {
          spec: spec.relative,
          name: spec.name,
          stats: results.stats,
          tests: (results.tests || []).map((t) => ({
            title: Array.isArray(t.title) ? t.title.join(' > ') : String(t.title),
            state: t.state,
            duration: t.duration || 0,
            error: t.displayError || null,
          })),
        };
        fs.appendFileSync(jsonlPath, `${JSON.stringify(entry)}\n`, 'utf8');
      });
      return config;
    },
  },
});
