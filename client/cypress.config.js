import { defineConfig } from 'cypress'

// E2E tests run against the app in the browser (npm run dev must be running).
// cypress/e2e        → hand-written tests
// cypress/integration → tests converted from the Chrome Recorder (npx @cypress/chrome-recorder file.json)
export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:5173',
    specPattern: ['cypress/e2e/**/*.cy.js', 'cypress/integration/**/*.cy.js'],
    supportFile: false,
    video: false,
  },
})
