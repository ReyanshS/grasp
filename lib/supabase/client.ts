import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { getSupabaseEnv } from "@/lib/env";

let browserClient: SupabaseClient<Database> | undefined;

/** Supabase client for Client Components. One shared instance per tab. */
export function createClient(): SupabaseClient<Database> {
  if (browserClient) return browserClient;
  const { url, publishableKey } = getSupabaseEnv();
  browserClient = createBrowserClient<Database>(url, publishableKey);
  return browserClient;
}
