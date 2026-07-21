import { createClient } from "@supabase/supabase-js";
import { env } from "./env.js";

// Service-role client for backend use only — never expose this key to the
// frontend. Row Level Security should still be enabled on every table;
// this client is used for trusted server-side operations.
export const supabase = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});
