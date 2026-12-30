import { defineConfig } from "@playwright/test";
export default defineConfig({
  use: {
    baseURL: "http://localhost:4174",
    launchOptions: { executablePath: process.env.CHROMIUM },
  },
  webServer: {
    command: "npx vite preview --port 4174",
    port: 4174,
    reuseExistingServer: true,
  },
});
