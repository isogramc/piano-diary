# End-to-end tests

Playwright tests that drive the real app in a browser against a **separate test Supabase project**.
They use two fixed accounts (Alice and Bob) and reuse their sessions, so a normal run sends no emails,
makes few or no login requests, and never hits Supabase's rate limits.

## One-time setup
1. **Create a test project** in Supabase (e.g. `piano-diary-test`; the free plan allows two projects)
   and run `supabase/schema.sql` in its SQL Editor, just like the real one.
2. **Create the two fixed accounts**: Authentication > Users > **Add user** > **Create new user**.
   Use any addresses (e.g. `alice@example.com`, `bob@example.com`), a password, and tick
   **Auto Confirm User** so no confirmation email is sent. Each gets the example songs automatically.
3. **CAPTCHA in the test project**: either leave it off, or turn on Turnstile with Cloudflare's
   always-pass test secret key `1x0000000000000000000000000000000AA`.
4. Copy `.env.test.example` to `.env.test.local` and fill in the test project's URL and
   publishable key and the two accounts. (`.env.test.local` is git-ignored.)
5. Install the browser once: `npx playwright install chromium`

## Running
```
npm run test:e2e
```
Playwright starts its own dev server on port 5174 and hands it the values from `.env.test.local`,
which take priority over `.env.local`. The config also refuses to run if the test URL is your real project.

## How sessions are reused
`tests/auth.setup.js` runs first. For each account it checks the saved session in
`tests/.auth/<name>.json`; if it still has more than 15 minutes left it is reused as-is,
otherwise the account logs in once (through the API, not the login form) and the new session
is saved. Every test then starts already logged in via `test.use({ storageState: ... })`.

Two things keep reused sessions valid:
- Tests never log out: the app's "Log out" ends the session everywhere, which would invalidate
  the saved file. (If you do need a logout test, give it its own fresh login.)
- Sessions are never refreshed by the setup, because refreshing replaces the token stored in the file.

To force fresh logins, delete the `tests/.auth` folder.
