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
  /** Who can hear it besides me. */
  isPublic: boolean;
  groupIds: number[];
  groupNames: string[];
  /** Hidden from everyone else after 3 reports. */
  hidden: boolean;
  /** recordings/{user_id}/{id}: needed to delete the file. */
  storagePath: string;
};

const SIGNED_URL_SECONDS = 600;

/** The signed-in student's recordings, newest first. RLS limits this to their own rows and files. */
export async function loadMyRecordings(
  supabase: SupabaseClient<Database>,
  limit: number,
): Promise<{ recordings: SavedRecording[]; total: number; error: boolean }> {
  const { data, count, error } = await supabase
    .from("recordings")
    .select("id, local_date, duration_ms, storage_path, peaks, is_public, hidden_at, prompts(text), recording_groups(group_id, groups(name))", { count: "exact" })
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
      isPublic: row.is_public,
      groupIds: row.recording_groups.map((g) => g.group_id),
      groupNames: row.recording_groups.map((g) => g.groups?.name ?? "").filter(Boolean),
      hidden: row.hidden_at !== null,
      storagePath: row.storage_path,
    })),
    total: count ?? rows.length,
    error: false,
  };
}

/**
 * Deletes one of my recordings: the audio file, then the row (which also removes its sharing,
 * reports and feed entries). RLS allows both only for my own recording, so this can't touch anyone
 * else's. Safe to retry: removing a file that's already gone is not an error.
 */
export async function deleteMyRecording(
  supabase: SupabaseClient<Database>,
  recording: { id: string; storagePath: string },
): Promise<void> {
  const file = await supabase.storage.from("recordings").remove([recording.storagePath]);
  if (file.error) throw new Error("Couldn't delete the recording. Check your connection and try again.");
  const row = await supabase.from("recordings").delete().eq("id", recording.id);
  if (row.error) throw new Error("Couldn't delete the recording. Check your connection and try again.");
  notifyRecordingsChanged();
}

const RECORDINGS_CHANGED = "grasp:recordings-changed";

/** Tell open screens (streak, stats) that my recordings changed, so they fetch again. */
export function notifyRecordingsChanged(): void {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(RECORDINGS_CHANGED));
}

export function onRecordingsChanged(listener: () => void): () => void {
  window.addEventListener(RECORDINGS_CHANGED, listener);
  return () => window.removeEventListener(RECORDINGS_CHANGED, listener);
}
