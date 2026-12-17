import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/e2e",
  use: { channel: process.env.PW_CHANNEL, baseURL: "http://localhost:3180" },
  webServer: [
    {
      command: "node dist/apps/api/src/main.js",
      env: {
        NODE_ENV: "test",
        IDENTITY_MODE: "firebase-emulator",
        A03_ELIGIBLE: "adult-browser@example.test",
        PORT: "3001",
        WEB_ORIGIN: "http://localhost:3180",
      },
      url: "http://127.0.0.1:3001/api/v1/health/ready",
    },
    {
      command: "pnpm exec next start apps/web -H localhost -p 3180",
      url: "http://localhost:3180",
    },
  ],
});
