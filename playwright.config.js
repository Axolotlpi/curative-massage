import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  use: { baseURL: 'http://localhost:5173', trace: 'retain-on-failure' },
  webServer: {
    command: 'npm run dev -- --host localhost --port 5173 --strictPort',
    env: { VITE_SANITY_PROJECT_ID: 'r83xatdb', VITE_SANITY_DATASET: 'production', VITE_CONTACT_FORM: '' },
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
})
