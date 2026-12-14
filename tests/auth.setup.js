import fs from "node:fs";
import path from "node:path";
import { test as setup } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { USERS, authStorageKey } from "./users.js";

// Logs each fixed test user in ONCE and saves the session for every test to reuse.
// A saved session is reused across runs while its access token still has plenty of time left,
// so most runs make no login requests at all (no rate limits, no CAPTCHA, no emails).
// Sessions are never refreshed here: refreshing rotates the token and would invalidate the saved file.

const MIN_SECONDS_LEFT = 15 * 60; // log in again when less than 15 minutes remain
// With Cloudflare's always-pass test secret configured in the test project, any token is accepted.
const TEST_CAPTCHA_TOKEN = process.env.TEST_CAPTCHA_TOKEN || "XXXX.DUMMY.TOKEN.XXXX";

function savedSessionIsFresh(file) {
  try {
    const state = JSON.parse(fs.readFileSync(file, "utf8"));
    const item = state.origins[0].localStorage.find((entry) => entry.name === authStorageKey());
    const session = JSON.parse(item.value);
    return session.expires_at - Date.now() / 1000 > MIN_SECONDS_LEFT;
  } catch {
    return false;
  }
}

for (const [name, user] of Object.entries(USERS)) {
  setup(`session for ${name}`, async ({ baseURL }) => {
    if (!user.email || !user.password) {
      throw new Error(`Set the ${name} test account's email and password in .env.test.local (see tests/README.md).`);
    }
    if (savedSessionIsFresh(user.stateFile)) return; // reuse

    const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: user.password,
      options: { captchaToken: TEST_CAPTCHA_TOKEN },
    });
    if (error) throw new Error(`Couldn't log in the ${name} test account (${user.email}): ${error.message}`);

    fs.mkdirSync(path.dirname(user.stateFile), { recursive: true });
    const storageState = {
      cookies: [],
      origins: [
        {
          origin: new URL(baseURL).origin,
          localStorage: [{ name: authStorageKey(), value: JSON.stringify(data.session) }],
        },
      ],
    };
    fs.writeFileSync(user.stateFile, JSON.stringify(storageState, null, 2));
  });
}
