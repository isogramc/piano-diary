import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { USERS, authStorageKey } from "./users.js";

// The saved session of a fixed test user (written by auth.setup.js).
export function savedSession(userName) {
  const state = JSON.parse(fs.readFileSync(USERS[userName].stateFile, "utf8"));
  const item = state.origins[0].localStorage.find((entry) => entry.name === authStorageKey());
  return JSON.parse(item.value);
}

// A Supabase client acting as a test user (or logged out), for checks that bypass the UI.
// It sends the saved access token as-is and never refreshes it.
export function supabaseAs(userName) {
  const headers = userName ? { Authorization: `Bearer ${savedSession(userName).access_token}` } : {};
  return createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers },
  });
}
