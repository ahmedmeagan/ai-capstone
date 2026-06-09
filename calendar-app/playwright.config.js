import { defineConfig, devices } from '@playwright/test'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
// Ephemeral, gitignored data file so E2E runs never touch real data.
const DATA_FILE = join(__dirname, 'e2e', '.events.tmp.json')

export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/global-setup.js',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    // PW_SLOWMO (ms) slows each action so a headed run is watchable in a demo.
    launchOptions: { slowMo: Number(process.env.PW_SLOWMO || 0) },
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  // Boots the API and the Vite dev server (which proxies /api -> :3001).
  webServer: [
    {
      command: 'node server/index.js',
      env: { PORT: '3001', DATA_FILE },
      url: 'http://localhost:3001/api/events',
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
    {
      command: 'npm run dev',
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
  ],
})
