// Server only: imports next/headers via the server client, so it can't be bundled for the browser.
import { cache } from "react";
import { redirect } from "next/navigation";
import type { EnglishLevel } from "@/lib/validation";
import { createClient } from "@/lib/supabase/server";

export type Profile = {
  id: string;
  username: string;
  display_name: string;
  level: EnglishLevel;
};

// profiles uses column grants: always list these columns, never select('*').
export const PROFILE_COLUMNS = "id, username, display_name, level";

/** The signed-in user's id from the verified JWT, or null. Cached per request. */
export const getUserId = cache(async (): Promise<string | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims?.sub ?? null;
});

/** The signed-in user's profile, or null if onboarding isn't done. Cached per request. */
export const getMyProfile = cache(async (): Promise<Profile | null> => {
  const userId = await getUserId();
  if (!userId) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select(PROFILE_COLUMNS).eq("id", userId).maybeSingle();
  if (error) throw new Error("Could not load your profile.");
  return data;
});

/** For pages inside the app: must be signed in and onboarded. */
export async function requireProfile(): Promise<Profile> {
  const userId = await getUserId();
  if (!userId) redirect("/login");
  const profile = await getMyProfile();
  if (!profile) redirect("/onboarding");
  return profile;
}
