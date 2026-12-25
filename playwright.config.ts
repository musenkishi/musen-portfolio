import { defineConfig, devices } from "@playwright/test"

const port = Number(process.env.PORT ?? 3000)
const externalBaseURL = process.env.PLAYWRIGHT_BASE_URL

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: externalBaseURL ?? `http://127.0.0.1:${port}`,
    trace: "on-first-retry",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: externalBaseURL
    ? undefined
    : {
        command: "bun run start:standalone",
        url: `http://127.0.0.1:${port}`,
        env: { HOSTNAME: "127.0.0.1", PORT: String(port) },
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
})
