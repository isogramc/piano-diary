# Setting up Supabase for Piano Diary

Supabase is Piano Diary's whole backend: accounts, logins, password reset, and the
songs/tracks database. There is no separate server to run. Menu names below may differ
slightly if Supabase has changed its dashboard.

## 1. Create the project
1. Sign up at https://supabase.com and click **New project**.
2. Name it `piano-diary`, choose a **database password** (save it in your password manager),
   and pick the region closest to your users.
3. Wait a minute or two while it starts.

## 2. Create the database
1. Open **SQL Editor** > **New query**.
2. Paste the whole of `supabase/schema.sql` from this project and click **Run**.
3. It should finish with "Success. No rows returned". You can run it again safely later.

## 3. Login settings
In **Authentication**:
- **URL Configuration** > **Site URL**: your new Netlify address, e.g. `https://piano-diary.netlify.app`
  (use `http://localhost:5173` until the Netlify site exists).
- **URL Configuration** > **Redirect URLs**: add
  `http://localhost:5173/**` and `https://<your-netlify-address>/**`.
  These are where the confirmation and password-reset links may send people.
- **Sign In / Providers** > **Email**: leave **Confirm email** switched on
  (switch it off if you want people to log in straight after signing up).

Supabase's built-in email sender is only meant for testing and sends just a few emails per
hour. Before launching, set up your own email sender under **Authentication** > **Emails** >
**SMTP Settings** (for example with Resend or Postmark).

## 3b. Bot protection (CAPTCHA)
Piano Diary supports Cloudflare Turnstile on sign-up, log-in, password reset and
"resend email". Do these steps **in this order**, or logins stop working in between:

1. Cloudflare dashboard (free account) > **Turnstile** > **Add widget**. Add the hostnames
   `localhost` and your Netlify address (e.g. `piano-diary.netlify.app`). Choose **Managed**.
   You get a **site key** and a **secret key**.
2. Put the **site key** in `.env.local` as `VITE_TURNSTILE_SITE_KEY=...` and in Netlify's
   environment variables, then redeploy. The forms now show the security check.
3. Supabase > **Authentication** > **Attack Protection** (may be called "Bot and Abuse Protection"):
   switch on **Enable Captcha protection**, provider **Turnstile**, and paste the **secret key**.

From then on Supabase rejects sign-ups and log-ins without a valid check. To switch CAPTCHA off,
reverse the order: turn it off in Supabase first, then remove the site key.

## 3c. Email limits
Supabase limits how often emails are sent (about one per address per minute, and only a few per
hour in total with the built-in sender). Piano Diary shows a countdown on "Resend" and
"Send reset link", and a "check your inbox, try again in a minute" message when the limit is hit.
For real users, set up your own email sender (step 3) and raise the limits under
**Authentication** > **Rate Limits**.

## 4. Connect the app
1. In Supabase, open **Project Settings** > **API Keys** (or the **Connect** button) and copy:
   - the **Project URL**
   - the **publishable** key (older projects call it the **anon public** key).
     Never use the **secret** / **service_role** key in the app.
2. Paste them into `.env.local` in this project:
   ```
   VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
   VITE_SUPABASE_KEY=sb_publishable_...
   ```
3. Run `npm install`, then `npm run dev`. The yellow "not connected" notice should be gone.

## 5. Try it
- Sign up with a real email address, click the link in the confirmation email,
  and you should land in your practice room with three example songs.
- Record a track, open a song, play it back.
- Log out and use **Forgot password?** in the login window.

## 6. The live site (Netlify)
1. Netlify > **Add new site** > **Import an existing project** > GitHub > `piano-diary`.
   Build command `npm run build`, publish directory `dist`.
2. Before (or right after) the first deploy, open **Site configuration** > **Environment variables**
   and add `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY` with the same values as `.env.local`.
   Then trigger a new deploy so the build picks them up.
3. Add the Netlify address to Supabase's **Site URL** and **Redirect URLs** (step 3).
   (`public/_redirects` makes links like `/reset-password` work on Netlify.)
