import { createClient } from "@supabase/supabase-js";

// Set these in .env.local (local) and in Netlify's environment variables (live site).
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_KEY;

// Still the example values from .env.example? Then it isn't set up yet.
export const isSupabaseConfigured = Boolean(url && key && !url.includes("your-project-ref") && !key.startsWith("your-"));

// A placeholder keeps the app from crashing before it is configured; App shows a setup notice instead.
export const supabase = createClient(isSupabaseConfigured ? url : "https://not-configured.supabase.co", isSupabaseConfigured ? key : "not-configured");
