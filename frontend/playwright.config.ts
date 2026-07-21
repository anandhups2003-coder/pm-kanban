import path from "path";
import { defineConfig, devices } from "@playwright/test";

const frontendDir = path.resolve(process.cwd());
const uvBin = path.join(process.env.USERPROFILE ?? "", ".local", "bin");

export default defineConfig({
  testDir: "./tests",
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run serve:e2e",
    cwd: frontendDir,
    url: "http://127.0.0.1:3000/api/health",
    reuseExistingServer: true,
    timeout: 120_000,
    env: {
      ...process.env,
      STATIC_DIR: path.join(frontendDir, "out"),
      PATH: `${uvBin}${path.delimiter}${process.env.PATH ?? ""}`,
    },
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
