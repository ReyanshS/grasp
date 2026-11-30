import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import type { Relation } from "@/lib/friends";
import { notifyRecording } from "@/lib/push/client";

type Client = SupabaseClient<Database>;
type Level = Database["public"]["Enums"]["english_level"];
export type ReportReason = Database["public"]["Enums"]["report_reason"];

const SIGNED_URL_SECONDS = 600;
export const FEED_PAGE_SIZE = 20;

/** One shared recording in a feed. Never carries the author's user id. */
export type Post = {
  id: string;
  createdAt: string;
  localDate: string;
  durationMs: number;
  peaks: number[] | null;
  promptText: string;
  username: string;
  displayName: string;
  level: Level;
  isMine: boolean;
  isFriend: boolean;
  /** Own posts only: where it's shared. */
  sharedPublic: boolean;
  groupIds: number[];
  groupNames: string[];
  /** Own posts only: hidden after 3 reports. */
  isHidden: boolean;
  src: string | null;
};

export type FeedScope = { kind: "friends" } | { kind: "group"; groupId: number } | { kind: "person"; username: string };

/** One page of posts I'm allowed to hear, newest first. Pass the last post's createdAt to page. */
export async function fetchFeed(supabase: Client, scope: FeedScope, before?: string): Promise<Post[]> {
  const { data, error } = await supabase.rpc("feed", {
    p_group_id: scope.kind === "group" ? scope.groupId : undefined,
    p_username: scope.kind === "person" ? scope.username : undefined,
    p_before: before,
    p_limit: FEED_PAGE_SIZE,
  });
  if (error) throw new Error("Could not load posts.");

  // Signed before render so a tap plays right away on iOS. The storage policy only signs
  // files this student may hear (the same rule the feed uses).
  const signed = data.length
    ? await supabase.storage.from("recordings").createSignedUrls(
        data.map((row) => row.storage_path),
        SIGNED_URL_SECONDS,
      )
    : { data: [] };
  const urlByPath = new Map((signed.data ?? []).map((s) => [s.path, s.signedUrl]));

  return data.map((row) => ({
    id: row.recording_id,
    createdAt: row.created_at,
    localDate: row.local_date,
    durationMs: row.duration_ms,
    peaks: row.peaks?.length ? row.peaks : null,
    promptText: row.prompt_text,
    username: row.username,
    displayName: row.display_name,
    level: row.level,
    isMine: row.is_mine,
    isFriend: row.is_friend,
    sharedPublic: row.shared_public === true,
    groupIds: row.group_ids ?? [],
    groupNames: row.group_names ?? [],
    isHidden: row.is_hidden,
    src: urlByPath.get(row.storage_path) ?? null,
  }));
}

// ---------- visibility ----------

export type Visibility = { isPublic: boolean; groupIds: number[] };

export const PRIVATE: Visibility = { isPublic: false, groupIds: [] };

export function isPrivate(v: Visibility): boolean {
  return !v.isPublic && v.groupIds.length === 0;
}

export async function setVisibility(supabase: Client, recordingId: string, v: Visibility): Promise<void> {
  const { error } = await supabase.rpc("set_recording_visibility", {
    p_id: recordingId,
    p_public: v.isPublic,
    p_group_ids: v.groupIds,
  });
  if (error) throw new Error("Could not change who can hear this.");
  // Shared with a group later: its members hear about it (once per group per day).
  if (v.groupIds.length > 0) notifyRecording(recordingId);
}

/** "Only me", "Friends · Spanish speakers", ... (isPublic = shared with my friends) */
export function visibilityLabel(isPublic: boolean, groupNames: readonly string[]): string {
  const parts = [...(isPublic ? ["Friends"] : []), ...groupNames];
  return parts.length ? parts.join(" · ") : "Only me";
}

// ---------- reporting and blocking ----------

export const REPORT_REASONS: readonly { value: ReportReason; label: string }[] = [
  { value: "inappropriate", label: "Inappropriate" },
  { value: "bullying", label: "Bullying or mean" },
  { value: "personal_info", label: "Shares personal info" },
  { value: "spam", label: "Spam" },
  { value: "other", label: "Something else" },
];

export async function reportPost(supabase: Client, recordingId: string, reason: ReportReason): Promise<void> {
  const { error } = await supabase.rpc("report_recording", { p_id: recordingId, p_reason: reason });
  if (error) {
    throw new Error(error.hint === "too_many" ? "You've sent a lot of reports today. Try again tomorrow." : "Could not send the report.");
  }
}

export async function blockAuthor(supabase: Client, recordingId: string): Promise<void> {
  const { error } = await supabase.rpc("block_author", { p_recording_id: recordingId });
  if (error) throw new Error("Could not block.");
}

export async function blockUser(supabase: Client, username: string): Promise<void> {
  const { error } = await supabase.rpc("block_user", { p_username: username });
  if (error) throw new Error("Could not block.");
}

export async function unblockUser(supabase: Client, username: string): Promise<void> {
  const { error } = await supabase.rpc("unblock_user", { p_username: username });
  if (error) throw new Error("Could not unblock.");
}

export type BlockedPerson = { username: string; displayName: string };

export async function fetchBlocked(supabase: Client): Promise<BlockedPerson[]> {
  const { data, error } = await supabase.rpc("my_blocks");
  if (error) throw new Error("Could not load blocked people.");
  return data.map((row) => ({ username: row.username, displayName: row.display_name }));
}

// ---------- profiles ----------

export type PublicProfile = {
  username: string;
  displayName: string;
  level: Level;
  streakDays: number;
  streakActive: boolean;
  sharedCount: number;
  relation: Relation;
  friendshipId: string | null;
};

const RELATIONS: readonly Relation[] = ["self", "friends", "sent", "received", "none"];

/** Someone's profile, or null if not found (or blocked either way — shown the same). */
export async function fetchPublicProfile(supabase: Client, username: string, localDate: string): Promise<PublicProfile | null> {
  const { data, error } = await supabase.rpc("public_profile", { p_username: username, p_local_date: localDate });
  if (error) throw new Error("Could not load this profile.");
  const row = data[0];
  if (!row) return null;
  return {
    username: row.username,
    displayName: row.display_name,
    level: row.level,
    streakDays: row.streak_days,
    streakActive: row.streak_active,
    sharedCount: row.shared_count,
    relation: RELATIONS.find((r) => r === row.relation) ?? "none",
    friendshipId: row.friendship_id,
  };
}

export function profileHref(username: string): string {
  return `/u/${encodeURIComponent(username)}`;
}
