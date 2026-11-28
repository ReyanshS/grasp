import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

/** A saved recording, ready to show and play. */
export type SavedRecording = {
  id: string;
  localDate: string;
  durationMs: number;
  promptText: string;
  /** Waveform bars (0–100), or null for clips saved before waveforms existed. */
  peaks: number[] | null;
  /** Signed URL (10 min), created before render so a tap can play right away on iOS. */
  src: string | null;
};

const SIGNED_URL_SECONDS = 600;

/** The signed-in student's recordings, newest first. RLS limits this to their own rows and files. */
export async function loadMyRecordings(
  supabase: SupabaseClient<Database>,
  limit: number,
): Promise<{ recordings: SavedRecording[]; total: number; error: boolean }> {
  const { data, count, error } = await supabase
    .from("recordings")
    .select("id, local_date, duration_ms, storage_path, peaks, prompts(text)", { count: "exact" })
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) return { recordings: [], total: 0, error: true };

  const rows = data ?? [];
  const signed = rows.length
    ? await supabase.storage.from("recordings").createSignedUrls(
        rows.map((row) => row.storage_path),
        SIGNED_URL_SECONDS,
      )
    : { data: [] };
  const urlByPath = new Map((signed.data ?? []).map((s) => [s.path, s.signedUrl]));

  return {
    recordings: rows.map((row) => ({
      id: row.id,
      localDate: row.local_date,
      durationMs: row.duration_ms,
      promptText: row.prompts?.text ?? "",
      peaks: row.peaks?.length ? row.peaks : null,
      src: urlByPath.get(row.storage_path) ?? null,
    })),
    total: count ?? rows.length,
    error: false,
  };
}
