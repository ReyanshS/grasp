// Server only. Importing this from a Client Component fails the build ("server-only"),
// so the secret key can never reach a browser bundle.
import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { getSupabaseEnv } from "@/lib/env";

/**
 * Supabase client with the secret key (sb_secret_...). It bypasses Row Level Security, so it's used
 * only where a student's own session can't act: writing debate results (app/api/debate/[id]/judge,
 * so students can't fake their scores), sending notifications (app/api/notify/..., which reads other
 * students' devices and group members), and two things in account deletion:
 * removing their roleplays' turn files (that bucket has no delete policy) and deleting their auth user.
 * Callers must only pass ids taken from the verified session, never from the request.
 */
export function createAdminClient(): SupabaseClient<Database> {
  // No NEXT_PUBLIC_ prefix: Next.js never inlines it into client code.
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!secretKey?.startsWith("sb_secret_")) {
    throw new Error(
      "Missing SUPABASE_SECRET_KEY (sb_secret_...). Add it to .env.local (and Vercel's environment variables), then restart.",
    );
  }
  const { url } = getSupabaseEnv();
  return createClient<Database>(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
