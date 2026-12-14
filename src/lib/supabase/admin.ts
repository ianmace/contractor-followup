import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// Full-access Supabase connection that ignores the per-contractor privacy rules.
// ONLY use this in server code that must work across all contractors, like the
// daily follow-up job. Never import it into anything that runs in the browser.
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) {
    throw new Error("SUPABASE_SECRET_KEY is not set in Vercel's environment variables.");
  }
  return createSupabaseClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
