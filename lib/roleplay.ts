import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import type { EnglishLevel } from "@/lib/validation";
import { notifyRoleplay } from "@/lib/push/client";

type Client = SupabaseClient<Database>;
export type RoleplayStatus = Database["public"]["Enums"]["roleplay_status"];

/** Turn limit (45 s) and the shortest turn worth sending. */
export const TURN_MAX_MS = 45_000;
export const TURN_MIN_MS = 2_000;

const SIGNED_URL_SECONDS = 600;

// ---------- topics and scenes ----------

export type Topic = { id: number; name: string; icon: string };

/** A debate: role A argues one side, role B the other (can have an AI judge). */
export type SceneKind = Database["public"]["Enums"]["scene_kind"];

export type Scene = {
  id: number;
  topicId: number;
  kind: SceneKind;
  title: string;
  roleA: string;
  roleABrief: string;
  roleB: string;
  roleBBrief: string;
  goal: string;
  level: EnglishLevel;
  turnsPerRole: number;
};

const SCENE_COLUMNS = "id, topic_id, kind, title, role_a, role_a_brief, role_b, role_b_brief, goal, level, turns_per_role";

type SceneRow = {
  id: number;
  topic_id: number;
  kind: SceneKind;
  title: string;
  role_a: string;
  role_a_brief: string;
  role_b: string;
  role_b_brief: string;
  goal: string;
  level: EnglishLevel;
  turns_per_role: number;
};

function toScene(row: SceneRow): Scene {
  return {
    id: row.id,
    topicId: row.topic_id,
    kind: row.kind,
    title: row.title,
    roleA: row.role_a,
    roleABrief: row.role_a_brief,
    roleB: row.role_b,
    roleBBrief: row.role_b_brief,
    goal: row.goal,
    level: row.level,
    turnsPerRole: row.turns_per_role,
  };
}

export async function fetchTopicsAndScenes(supabase: Client): Promise<{ topics: Topic[]; scenes: Scene[] }> {
  const [topics, scenes] = await Promise.all([
    supabase.from("topics").select("id, name, icon").order("id"),
    supabase.from("scenes").select(SCENE_COLUMNS).order("level").order("id"),
  ]);
  if (topics.error || scenes.error) throw new Error("Could not load scenes.");
  return { topics: topics.data, scenes: scenes.data.map(toScene) };
}

export async function fetchScene(supabase: Client, id: number): Promise<Scene> {
  const { data, error } = await supabase.from("scenes").select(SCENE_COLUMNS).eq("id", id).single();
  if (error) throw new Error("Could not load the scene.");
  return toScene(data);
}

// ---------- inbox ----------

export type InboxItem = {
  id: string;
  sceneId: number;
  sceneTitle: string;
  topicName: string;
  status: RoleplayStatus;
  /** The signed-in student is user_a (the inviter, role A). */
  iAmA: boolean;
  myRole: string;
  partnerName: string;
  /** It's my turn, or an invite is waiting for my answer. */
  needsMe: boolean;
  turnsDone: number;
  totalTurns: number;
  lastActivity: string;
  /** The partner tapped End before the last turn. */
  endedByPartner: boolean;
};

export async function fetchInbox(supabase: Client): Promise<InboxItem[]> {
  const { data, error } = await supabase.rpc("roleplay_inbox");
  if (error) throw new Error("Could not load your roleplays.");
  return data.map((row) => ({
    id: row.id,
    sceneId: row.scene_id,
    sceneTitle: row.scene_title,
    topicName: row.topic_name,
    status: row.status,
    iAmA: row.i_am_a,
    myRole: row.my_role,
    partnerName: row.partner_name,
    needsMe: row.needs_me,
    turnsDone: row.turns_done,
    totalTurns: row.total_turns,
    lastActivity: row.last_activity,
    endedByPartner: row.ended_by_partner,
  }));
}

/** Roleplays waiting on the signed-in student (the tab-bar badge). */
export async function fetchNeedsMeCount(supabase: Client): Promise<number> {
  const { data, error } = await supabase.rpc("roleplay_needs_me_count");
  if (error) throw new Error("Could not load the roleplay count.");
  return data;
}

// ---------- one roleplay ----------

export type Turn = {
  id: string;
  speakerId: string;
  turnIndex: number;
  durationMs: number;
  /** Signed URL (10 min), created before render so a tap can play right away on iOS. */
  src: string | null;
};

export type Person = { id: string; displayName: string };

export type RoleplayDetail = {
  id: string;
  status: RoleplayStatus;
  currentTurnUser: string | null;
  finishedAt: string | null;
  /** The partner tapped End before the last turn. */
  endedByPartner: boolean;
  /** Debate the two students agreed to have judged by AI. */
  aiJudge: boolean;
  scene: Scene;
  topicName: string;
  me: Person;
  partner: Person;
  iAmA: boolean;
  myRole: string;
  myBrief: string;
  partnerRole: string;
  totalTurns: number;
  turns: Turn[];
};

/** Speaker of a turn index: even = user_a, odd = user_b. */
export function isMyTurnIndex(detail: Pick<RoleplayDetail, "iAmA">, turnIndex: number): boolean {
  return (turnIndex % 2 === 0) === detail.iAmA;
}

/** One roleplay with its turns, or null if it doesn't exist or the student isn't in it (RLS). */
export async function fetchRoleplay(supabase: Client, id: string, myId: string): Promise<RoleplayDetail | null> {
  const { data: r, error } = await supabase
    .from("roleplays")
    .select(`id, status, user_a, user_b, current_turn_user, finished_at, ended_by, ai_judge, scenes(${SCENE_COLUMNS}, topics(name))`)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("Could not load this roleplay.");
  if (!r || !r.scenes) return null;

  const iAmA = r.user_a === myId;
  const partnerId = iAmA ? r.user_b : r.user_a;
  const [people, turns] = await Promise.all([
    // profiles uses column grants: list columns, never select('*').
    supabase.from("profiles").select("id, display_name").in("id", [myId, partnerId]),
    supabase
      .from("roleplay_turns")
      .select("id, speaker_id, turn_index, duration_ms, storage_path")
      .eq("roleplay_id", id)
      .order("turn_index"),
  ]);
  if (people.error || turns.error) throw new Error("Could not load this roleplay.");

  const rows = turns.data;
  const signed = rows.length
    ? await supabase.storage.from("roleplay-turns").createSignedUrls(
        rows.map((t) => t.storage_path),
        SIGNED_URL_SECONDS,
      )
    : { data: [] };
  const urlByPath = new Map((signed.data ?? []).map((s) => [s.path, s.signedUrl]));
  const nameOf = (userId: string) => people.data.find((p) => p.id === userId)?.display_name ?? "Your friend";

  const scene = toScene(r.scenes);
  return {
    id: r.id,
    status: r.status,
    currentTurnUser: r.current_turn_user,
    finishedAt: r.finished_at,
    endedByPartner: r.ended_by === partnerId,
    aiJudge: r.ai_judge,
    scene,
    topicName: r.scenes.topics?.name ?? "",
    me: { id: myId, displayName: nameOf(myId) },
    partner: { id: partnerId, displayName: nameOf(partnerId) },
    iAmA,
    myRole: iAmA ? scene.roleA : scene.roleB,
    myBrief: iAmA ? scene.roleABrief : scene.roleBBrief,
    partnerRole: iAmA ? scene.roleB : scene.roleA,
    totalTurns: scene.turnsPerRole * 2,
    turns: rows.map((t) => ({
      id: t.id,
      speakerId: t.speaker_id,
      turnIndex: t.turn_index,
      durationMs: t.duration_ms,
      src: urlByPath.get(t.storage_path) ?? null,
    })),
  };
}

// ---------- actions (all checked again in the database) ----------

export type InviteResult = { ok: true; id: string } | { ok: false; reason: "too_many" | "failed" };

/** `aiJudge` only for debates (the database refuses it on other scenes). */
export async function inviteToRoleplay(
  supabase: Client,
  sceneId: number,
  friendId: string,
  aiJudge = false,
): Promise<InviteResult> {
  const { data, error } = await supabase.rpc("invite_to_roleplay", {
    p_scene_id: sceneId,
    p_friend_id: friendId,
    p_ai_judge: aiJudge,
  });
  if (error) return { ok: false, reason: error.hint === "too_many" ? "too_many" : "failed" };
  notifyRoleplay(data.id);
  return { ok: true, id: data.id };
}

/**
 * Whether an invite has the AI judge on, read from the database (never from what the screen was
 * handed), so the friend always sees the real setting before accepting.
 */
export async function fetchAiJudge(supabase: Client, roleplayId: string): Promise<boolean> {
  const { data, error } = await supabase.from("roleplays").select("ai_judge").eq("id", roleplayId).single();
  if (error) throw new Error("Could not load the invite.");
  return data.ai_judge;
}

/** The invited friend accepts (the scene starts, inviter speaks first) or declines. */
export async function respondToRoleplay(supabase: Client, id: string, accept: boolean): Promise<void> {
  const { error } = await supabase.rpc("respond_to_roleplay", { roleplay_id: id, accept });
  if (error) throw new Error("Could not answer the invite.");
  // Accepted: the inviter speaks first, so it's now their turn.
  if (accept) notifyRoleplay(id);
}

export async function endRoleplay(supabase: Client, id: string): Promise<void> {
  const { error } = await supabase.rpc("end_roleplay", { roleplay_id: id });
  if (error) throw new Error("Could not end the scene.");
}

export type UnseenEnding = { id: string; sceneTitle: string; partnerName: string };

/** Scenes the partner ended that the signed-in student hasn't been told about yet. */
export async function fetchUnseenEndings(supabase: Client): Promise<UnseenEnding[]> {
  const { data, error } = await supabase.rpc("my_unseen_endings");
  if (error) throw new Error("Could not load ended scenes.");
  return data.map((row) => ({ id: row.id, sceneTitle: row.scene_title, partnerName: row.partner_name }));
}

/** Marks the "ended" notice as seen. A no-op if there's nothing to acknowledge. */
export async function acknowledgeEnd(supabase: Client, id: string): Promise<void> {
  const { error } = await supabase.rpc("acknowledge_roleplay_end", { roleplay_id: id });
  if (error) throw new Error("Could not update the scene.");
}

export async function cancelRoleplayInvite(supabase: Client, id: string): Promise<void> {
  const { error } = await supabase.rpc("cancel_roleplay_invite", { roleplay_id: id });
  if (error) throw new Error("Could not cancel the invite.");
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function isUuid(value: string): boolean {
  return UUID.test(value);
}

/** "Customer" -> "customer", for "You're the customer". */
export function lowerRole(role: string): string {
  return role.charAt(0).toLowerCase() + role.slice(1);
}
