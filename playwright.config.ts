import { defineConfig } from "@playwright/test";
export default defineConfig({
  use: {
    baseURL: process.env.TEST_URL || "http://localhost:4174",
    launchOptions: { executablePath: process.env.CHROMIUM },
  },
  webServer: process.env.TEST_URL
    ? undefined
    : {
        command: "npx vite preview --port 4174",
        port: 4174,
        reuseExistingServer: true,
      },
});
