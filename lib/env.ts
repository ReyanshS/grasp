// Only the publishable key (sb_publishable_...) is read here, and it's the only key in client code.
// The one exception, server only: SUPABASE_SECRET_KEY in lib/supabase/admin.ts, for account deletion.

export type SupabaseEnv = {
  url: string;
  publishableKey: string;
};

export function getSupabaseEnv(): SupabaseEnv {
  // Referenced literally so Next.js inlines them into client bundles.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "Missing Supabase settings. Set NEXT_PUBLIC_SUPABASE_URL and " +
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (sb_publishable_...) in .env.local, then restart the dev server.",
    );
  }

  return { url, publishableKey };
}
