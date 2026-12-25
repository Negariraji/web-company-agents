import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  use: { baseURL: process.env.BASE_URL || "http://localhost:3000" },
  webServer: process.env.BASE_URL ? undefined : { command: "node project/out/server.js", url: "http://localhost:3000", reuseExistingServer: true },
});
