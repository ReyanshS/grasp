import type { SupabaseClient } from "@supabase/supabase-js";
import { createStore, del, entries, get, set, type UseStore } from "idb-keyval";
import type { Database } from "@/lib/database.types";

/**
 * The upload queue. "The app must never lose a recording."
 *
 * 1. Save the recording to IndexedDB first (survives refresh, offline, app close).
 * 2. Upload the file to Storage.
 * 3. Insert the database row.
 * 4. Only then delete the local copy.
 *
 * Every step is safe to retry: the id is generated on the device, so a repeated upload gets
 * "already exists" and a repeated insert gets a duplicate-key error, and both count as done.
 * `kind` leaves room for roleplay turns later.
 */

export type QueuedRecording = {
  kind: "recording";
  id: string;
  userId: string;
  promptId: number;
  promptText: string;
  localDate: string;
  mimeType: string;
  durationMs: number;
  /** Waveform thumbnail (0–100 bars). Missing on items queued before waveforms existed. */
  peaks?: number[];
  blob: Blob;
  createdAt: number;
  attempts: number;
  lastError?: string;
};

export type QueueItem = QueuedRecording;

/** What the UI needs (no Blob). */
export type QueueSummary = Omit<QueueItem, "blob">;

let store: UseStore | null = null;
function queueStore(): UseStore {
  store ??= createStore("grasp-uploads", "queue");
  return store;
}

// ---------- change notifications (this tab + other tabs) ----------

type Listener = () => void;
const listeners = new Set<Listener>();
let channel: BroadcastChannel | null = null;

function notify(fromOtherTab = false) {
  listeners.forEach((listener) => listener());
  if (!fromOtherTab) channel?.postMessage("changed");
}

export function subscribeToQueue(listener: Listener): () => void {
  if (!channel && typeof BroadcastChannel !== "undefined") {
    channel = new BroadcastChannel("grasp-uploads");
    channel.onmessage = () => notify(true);
  }
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// ---------- reading / writing ----------

export async function listQueue(): Promise<QueueSummary[]> {
  const all = await entries<string, QueueItem>(queueStore());
  return all
    .map(([, item]): QueueSummary => ({
      kind: item.kind,
      id: item.id,
      userId: item.userId,
      promptId: item.promptId,
      promptText: item.promptText,
      localDate: item.localDate,
      mimeType: item.mimeType,
      durationMs: item.durationMs,
      createdAt: item.createdAt,
      attempts: item.attempts,
      lastError: item.lastError,
    }))
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function getQueuedBlob(id: string): Promise<Blob | undefined> {
  return (await get<QueueItem>(id, queueStore()))?.blob;
}

/** Step 1: keep the recording on this device. Resolves once it's safely stored. */
export async function enqueue(item: Omit<QueuedRecording, "attempts" | "createdAt">): Promise<void> {
  if (item.blob.size === 0) throw new Error("Refusing to save an empty recording.");
  await set(item.id, { ...item, attempts: 0, createdAt: Date.now() } satisfies QueueItem, queueStore());
  // Ask the browser not to evict our storage (iOS can clear site data under pressure).
  void navigator.storage?.persist?.().catch(() => false);
  notify();
}

// ---------- uploading ----------

/** "audio/mp4;codecs=mp4a.40.2" -> "audio/mp4". The bucket only accepts the base type. */
function baseType(mimeType: string): string {
  return mimeType.split(";")[0]?.trim() ?? mimeType;
}

function isAlreadyUploaded(error: { message?: string; statusCode?: string; status?: number }): boolean {
  return (
    error.statusCode === "409" ||
    error.status === 409 ||
    /already exists|duplicate/i.test(error.message ?? "")
  );
}

async function uploadRecording(supabase: SupabaseClient<Database>, item: QueuedRecording): Promise<void> {
  const path = `${item.userId}/${item.id}`;

  const upload = await supabase.storage
    .from("recordings")
    .upload(path, item.blob, { contentType: baseType(item.mimeType), upsert: false });
  if (upload.error && !isAlreadyUploaded(upload.error as { message?: string; statusCode?: string; status?: number })) {
    throw new Error(upload.error.message);
  }

  const insert = await supabase.from("recordings").insert({
    id: item.id,
    user_id: item.userId,
    prompt_id: item.promptId,
    storage_path: path,
    mime_type: item.mimeType,
    duration_ms: Math.max(1, Math.round(item.durationMs)),
    local_date: item.localDate,
    peaks: item.peaks?.length ? item.peaks : null,
  });
  // 23505 = this row already exists from an earlier attempt.
  if (insert.error && insert.error.code !== "23505") throw new Error(insert.error.message);
}

export type ProcessResult = { uploaded: number; remaining: number };

let running: Promise<ProcessResult> | null = null;

/**
 * Uploads everything that belongs to the signed-in student. Items from another account stay
 * on the device until that student signs in again (never deleted, never uploaded as someone else).
 */
export function processQueue(supabase: SupabaseClient<Database>): Promise<ProcessResult> {
  // One run at a time in this tab...
  running ??= (async () => {
    try {
      const run = () => processAll(supabase);
      // ...and across tabs, when Web Locks are available.
      if (typeof navigator !== "undefined" && navigator.locks) {
        return await navigator.locks.request("grasp-upload-queue", run);
      }
      return await run();
    } finally {
      running = null;
    }
  })();
  return running;
}

async function processAll(supabase: SupabaseClient<Database>): Promise<ProcessResult> {
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id;
  const all = await entries<string, QueueItem>(queueStore());
  if (!userId) return { uploaded: 0, remaining: all.length };

  let uploaded = 0;
  for (const [id, item] of all.sort(([, a], [, b]) => a.createdAt - b.createdAt)) {
    if (item.userId !== userId) continue;
    try {
      await uploadRecording(supabase, item);
      await del(id, queueStore());
      uploaded++;
    } catch (error) {
      await set(
        id,
        { ...item, attempts: item.attempts + 1, lastError: error instanceof Error ? error.message : String(error) },
        queueStore(),
      );
    }
    notify();
  }
  const remaining = (await entries(queueStore())).length;
  return { uploaded, remaining };
}
