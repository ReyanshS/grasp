import type { SupabaseClient } from "@supabase/supabase-js";
import { createStore, del, entries, get, set, type UseStore } from "idb-keyval";
import type { Database } from "@/lib/database.types";
import { notifyRecording, notifyRoleplay } from "@/lib/push/client";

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
 * Daily recordings and roleplay turns share the queue (`kind`).
 */

type QueueBase = {
  id: string;
  userId: string;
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

export type QueuedRecording = QueueBase & {
  kind: "recording";
  promptId: number;
  promptText: string;
  /** Who can hear it. Missing on items queued before sharing existed: private. */
  isPublic?: boolean;
  groupIds?: number[];
};

export type QueuedTurn = QueueBase & {
  kind: "turn";
  roleplayId: string;
  /** The turn this answers (0-based). Sent only if it's still the next turn. */
  turnIndex: number;
  /**
   * Can never be sent: the scene ended, or the turn was already answered.
   * Kept on the phone (never deleted automatically) until the student deletes it.
   */
  blocked?: boolean;
};

export type QueueItem = QueuedRecording | QueuedTurn;

type WithoutBlob<T> = T extends unknown ? Omit<T, "blob"> : never;

/** What the UI needs (no Blob). */
export type QueueSummary = WithoutBlob<QueueItem>;
export type QueuedRecordingSummary = Omit<QueuedRecording, "blob">;
export type QueuedTurnSummary = Omit<QueuedTurn, "blob">;

export function isQueuedRecording(item: QueueSummary): item is QueuedRecordingSummary {
  return item.kind === "recording";
}

export function isQueuedTurn(item: QueueSummary): item is QueuedTurnSummary {
  return item.kind === "turn";
}

/** Items that will still upload (blocked turns never will). */
export function isUploadable(item: QueueSummary): boolean {
  return !(item.kind === "turn" && item.blocked);
}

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

function summarize(item: QueueItem): QueueSummary {
  const summary: Partial<QueueItem> = { ...item };
  delete summary.blob;
  return summary as QueueSummary;
}

export async function listQueue(): Promise<QueueSummary[]> {
  const all = await entries<string, QueueItem>(queueStore());
  return all.map(([, item]) => summarize(item)).sort((a, b) => b.createdAt - a.createdAt);
}

export async function getQueuedBlob(id: string): Promise<Blob | undefined> {
  return (await get<QueueItem>(id, queueStore()))?.blob;
}

/** Step 1: keep the recording on this device. Resolves once it's safely stored. */
type WithoutBookkeeping<T> = T extends unknown ? Omit<T, "attempts" | "createdAt"> : never;
type NewItem = WithoutBookkeeping<QueueItem>;

export async function enqueue(item: NewItem): Promise<void> {
  if (item.blob.size === 0) throw new Error("Refusing to save an empty recording.");
  const stored = { ...item, attempts: 0, createdAt: Date.now() } as QueueItem;
  await set(item.id, stored, queueStore());
  // Ask the browser not to evict our storage (iOS can clear site data under pressure).
  void navigator.storage?.persist?.().catch(() => false);
  notify();
}

/** Ids the student deleted from this phone (this tab). They left the queue without uploading. */
const discarded = new Set<string>();

/** True if this item left the queue because the student deleted it, not because it uploaded. */
export function wasDiscarded(id: string): boolean {
  return discarded.has(id);
}

/** The student chose to delete an item: a blocked turn, or a recording that hasn't uploaded yet. */
export async function removeFromQueue(id: string): Promise<void> {
  discarded.add(id);
  await del(id, queueStore());
  notify();
}

/** After an account is deleted: drop that account's unsent items from this phone (other accounts' stay). */
export async function removeUserItems(userId: string): Promise<void> {
  const all = await entries<string, QueueItem>(queueStore());
  for (const [id, item] of all) {
    if (item.userId !== userId) continue;
    discarded.add(id);
    await del(id, queueStore());
  }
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
    is_public: item.isPublic === true,
  });
  // 23505 = this row already exists from an earlier attempt.
  if (insert.error && insert.error.code !== "23505") throw new Error(insert.error.message);

  // Group sharing is a second step. Safe to repeat, so a retry after a partial upload finishes it.
  if (item.groupIds?.length) {
    const shared = await supabase.rpc("set_recording_visibility", {
      p_id: item.id,
      p_public: item.isPublic === true,
      p_group_ids: item.groupIds,
    });
    if (shared.error) throw new Error(shared.error.message);
  }
}

/** Thrown when a turn can never be sent. The item is kept and marked blocked. */
class BlockedTurnError extends Error {}

async function uploadTurn(supabase: SupabaseClient<Database>, item: QueuedTurn): Promise<void> {
  const path = `${item.roleplayId}/${item.id}`;

  // Already sent on an earlier attempt? Check first: after a successful insert the turn has moved
  // to the partner, so a repeat upload or insert would be refused as "not your turn".
  const existing = await supabase.from("roleplay_turns").select("id").eq("id", item.id).maybeSingle();
  if (existing.error) throw new Error(existing.error.message);
  if (existing.data) return;

  // Still this student's turn, and still the same turn they recorded for?
  const [roleplay, count] = await Promise.all([
    supabase.from("roleplays").select("status, current_turn_user").eq("id", item.roleplayId).maybeSingle(),
    supabase.from("roleplay_turns").select("id", { count: "exact", head: true }).eq("roleplay_id", item.roleplayId),
  ]);
  if (roleplay.error) throw new Error(roleplay.error.message);
  if (count.error) throw new Error(count.error.message);
  if (
    !roleplay.data ||
    roleplay.data.status !== "active" ||
    roleplay.data.current_turn_user !== item.userId ||
    count.count !== item.turnIndex
  ) {
    throw new BlockedTurnError("This scene has moved on, so the turn can't be sent.");
  }

  const upload = await supabase.storage
    .from("roleplay-turns")
    .upload(path, item.blob, { contentType: baseType(item.mimeType), upsert: false });
  if (upload.error && !isAlreadyUploaded(upload.error as { message?: string; statusCode?: string; status?: number })) {
    throw new Error(upload.error.message);
  }

  // RLS and the turn-order trigger check again here; the database has the final say.
  const insert = await supabase.from("roleplay_turns").insert({
    id: item.id,
    roleplay_id: item.roleplayId,
    speaker_id: item.userId,
    turn_index: item.turnIndex,
    storage_path: path,
    mime_type: item.mimeType,
    duration_ms: Math.max(1, Math.round(item.durationMs)),
    local_date: item.localDate,
    peaks: item.peaks?.length ? item.peaks : null,
  });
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
    if (item.kind === "turn" && item.blocked) continue;
    try {
      if (item.kind === "recording") await uploadRecording(supabase, item);
      else await uploadTurn(supabase, item);
      await del(id, queueStore());
      uploaded++;
      // Tell the partner it's their turn / the group there's a new post. Best effort; the server
      // sends each notification once, so a retry after an earlier attempt never notifies twice.
      if (item.kind === "turn") notifyRoleplay(item.roleplayId);
      else if (item.groupIds?.length) notifyRecording(item.id);
    } catch (error) {
      const lastError = error instanceof Error ? error.message : String(error);
      const next: QueueItem =
        item.kind === "turn" && error instanceof BlockedTurnError
          ? { ...item, attempts: item.attempts + 1, lastError, blocked: true }
          : { ...item, attempts: item.attempts + 1, lastError };
      await set(id, next, queueStore());
    }
    notify();
  }
  const remaining = (await entries<string, QueueItem>(queueStore())).filter(([, item]) => isUploadable(item)).length;
  return { uploaded, remaining };
}
