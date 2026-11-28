import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

export type DailyPrompt = Database["public"]["Functions"]["daily_prompt"]["Returns"][number];

const CACHE_KEY = "grasp:daily-prompt";

type Cached = { localDate: string; prompt: DailyPrompt };

/** Last prompt seen on this device, so recording still works when offline. */
export function readCachedPrompt(localDate: string): DailyPrompt | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw) as Cached;
    return cached.localDate === localDate ? cached.prompt : null;
  } catch {
    return null;
  }
}

function writeCachedPrompt(localDate: string, prompt: DailyPrompt) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ localDate, prompt } satisfies Cached));
  } catch {
    // Private mode or storage full: the app still works, just without the offline copy.
  }
}

export async function fetchDailyPrompt(supabase: SupabaseClient<Database>, localDate: string): Promise<DailyPrompt> {
  const { data, error } = await supabase.rpc("daily_prompt", { p_local_date: localDate });
  const prompt = data?.[0];
  if (error || !prompt) throw new Error(error?.message ?? "No prompt");
  writeCachedPrompt(localDate, prompt);
  return prompt;
}

export async function rerollDailyPrompt(supabase: SupabaseClient<Database>, localDate: string): Promise<DailyPrompt> {
  const { data, error } = await supabase.rpc("reroll_prompt", { p_local_date: localDate });
  const prompt = data?.[0];
  if (error || !prompt) throw new Error(error?.message ?? "No prompt");
  writeCachedPrompt(localDate, prompt);
  return prompt;
}
