import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir:"./tests/e2e",
  fullyParallel:false,
  retries:0,
  reporter:"list",
  use:{baseURL:process.env.TEST_WEB_URL??"http://127.0.0.1:3001",trace:"retain-on-failure",...devices["Desktop Chrome"]}
});
