import fs from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// End-to-end tests run against a SEPARATE Supabase project, set in .env.test.local
// (see tests/README.md). Those values are passed straight to the test server, so they always
// win over .env.local - the real project is never used by tests.

function readEnvFile(file) {
  if (!fs.existsSync(file)) return {};
  const values = {};
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!match) continue;
    values[match[1]] = match[2].replace(/^(['"])(.*)\1$/, "$2");
  }
  return values;
}

const testEnv = { ...readEnvFile(".env.test"), ...readEnvFile(".env.test.local") };
for (const [key, value] of Object.entries(testEnv)) process.env[key] ??= value;

const realUrl = { ...readEnvFile(".env"), ...readEnvFile(".env.local") }.VITE_SUPABASE_URL;
const testUrl = process.env.VITE_SUPABASE_URL;

if (!testUrl || !process.env.VITE_SUPABASE_KEY) {
  throw new Error("Missing test settings: copy .env.test.example to .env.test.local and fill it in (see tests/README.md).");
}
if (realUrl && testUrl === realUrl) {
  throw new Error("The tests point at your real Supabase project. Use a separate test project in .env.test.local.");
}

const PORT = 5174;

export default defineConfig({
  testDir: "./tests",
  // The fixed test accounts are shared, so tests run one at a time.
  workers: 1,
  fullyParallel: false,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "setup", testMatch: /auth\.setup\.js/ },
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      dependencies: ["setup"],
      testIgnore: /auth\.setup\.js/,
    },
  ],
  webServer: {
    command: `npm run dev -- --mode test --port ${PORT} --strictPort`,
    // Environment variables beat every .env file in Vite, so the test server uses the test project.
    env: {
      VITE_SUPABASE_URL: testUrl,
      VITE_SUPABASE_KEY: process.env.VITE_SUPABASE_KEY,
      VITE_TURNSTILE_SITE_KEY: process.env.VITE_TURNSTILE_SITE_KEY ?? "",
    },
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
