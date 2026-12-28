import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;
// Set BASE_URL to test a site that's already running, such as the live one.
const running = process.env.BASE_URL;

export default defineConfig({
  testDir: "tests",
  use: { baseURL: running ?? `http://localhost:${PORT}` },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: running ? undefined : { command: `next start -p ${PORT}`, port: PORT },
});
