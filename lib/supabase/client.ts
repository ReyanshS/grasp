import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "@/lib/env";

let browserClient: SupabaseClient | undefined;

/** Supabase client for Client Components. One shared instance per tab. */
export function createClient(): SupabaseClient {
  if (browserClient) return browserClient;
  const { url, publishableKey } = getSupabaseEnv();
  browserClient = createBrowserClient(url, publishableKey);
  return browserClient;
}
