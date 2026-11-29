import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/lib/database.types";

// Shared by the judge (server) and the recap screen (client). Nothing server-only in here.
// Despite the "debate" names (kept to match the tables), this covers AI feedback on any roleplay:
// debates get a verdict (scores + winner); regular scenes get feedback only.

type Client = SupabaseClient<Database>;

export type DebateSide = "a" | "b";
export type DebateWinner = Database["public"]["Enums"]["debate_winner"];
export type DebateResultStatus = Database["public"]["Enums"]["debate_result_status"];

/** The rubric. Each part is scored 1–5 per side; the higher total wins, equal totals are a draw. */
export const RUBRIC = [
  { key: "reasons", label: "Reasons", help: "Gave clear reasons for their side" },
  { key: "examples", label: "Examples", help: "Backed up reasons with examples" },
  { key: "rebuttal", label: "Answering back", help: "Replied to the other side's points" },
  { key: "clarity", label: "Clarity", help: "Easy to follow and understand" },
] as const;

export type RubricKey = (typeof RUBRIC)[number]["key"];
export type SideScores = Record<RubricKey, number>;
export type DebateScores = Record<DebateSide, SideScores>;

export const SCORE_MIN = 1;
export const SCORE_MAX = 5;
export const TOTAL_MAX = RUBRIC.length * SCORE_MAX;

/** Grammar tips per student, at most this many. */
export const MAX_TIPS = 3;

export type GrammarTip = {
  /** The student's own words, quoted from the transcript. */
  said: string;
  better: string;
  why: string;
  turnIndex: number;
};

/** Failure reasons the server stores (debate_results.error). */
export type JudgeError = "too_short" | "ai_unavailable" | "not_configured" | "failed";

export function sideTotal(scores: SideScores): number {
  return RUBRIC.reduce((sum, { key }) => sum + scores[key], 0);
}

/** Winner by the rubric: the higher total, or a draw. Decided here, never by the AI. */
export function winnerFromScores(scores: DebateScores): DebateWinner {
  const a = sideTotal(scores.a);
  const b = sideTotal(scores.b);
  return a === b ? "draw" : a > b ? "a" : "b";
}

// ---------- parsing (the database stores JSON; never trust its shape blindly) ----------

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isScore(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= SCORE_MIN && value <= SCORE_MAX;
}

export function parseSideScores(value: unknown): SideScores | null {
  if (!isRecord(value)) return null;
  const out: Partial<SideScores> = {};
  for (const { key } of RUBRIC) {
    const score = value[key];
    if (!isScore(score)) return null;
    out[key] = score;
  }
  return out as SideScores;
}

export function parseScores(value: Json | unknown): DebateScores | null {
  if (!isRecord(value)) return null;
  const a = parseSideScores(value.a);
  const b = parseSideScores(value.b);
  return a && b ? { a, b } : null;
}

export function parseTips(value: Json | unknown): GrammarTip[] {
  if (!Array.isArray(value)) return [];
  const tips: GrammarTip[] = [];
  for (const item of value) {
    if (!isRecord(item)) continue;
    const { said, better, why } = item;
    const turnIndex = item.turn_index ?? item.turnIndex;
    if (typeof said !== "string" || typeof better !== "string" || typeof why !== "string") continue;
    if (typeof turnIndex !== "number" || !Number.isInteger(turnIndex)) continue;
    tips.push({ said, better, why, turnIndex });
  }
  return tips.slice(0, MAX_TIPS);
}

// ---------- reading results (RLS: participants read the result; each student only their own tips) ----------

/** A judging attempt this old that is still "pending" is treated as stuck, so the student can retry. */
export const PENDING_STALE_MS = 5 * 60_000;

export type DebateResult =
  | { status: "pending"; stale: boolean }
  | { status: "failed"; error: JudgeError }
  | {
      status: "done";
      /** Debates only. Regular roleplay scenes get feedback with no scores or winner. */
      verdict: { winner: DebateWinner; scores: DebateScores } | null;
      analysisA: string;
      analysisB: string;
    };

function toJudgeError(value: string | null): JudgeError {
  return value === "too_short" || value === "ai_unavailable" || value === "not_configured" ? value : "failed";
}

/** null = judging hasn't started yet. */
export async function fetchDebateResult(supabase: Client, roleplayId: string): Promise<DebateResult | null> {
  const { data, error } = await supabase
    .from("debate_results")
    .select("status, winner, scores, analysis_a, analysis_b, error, updated_at")
    .eq("roleplay_id", roleplayId)
    .maybeSingle();
  if (error) throw new Error("Could not load the judge's result.");
  if (!data) return null;

  if (data.status === "pending") {
    return { status: "pending", stale: Date.now() - new Date(data.updated_at).getTime() > PENDING_STALE_MS };
  }
  if (data.status === "failed") return { status: "failed", error: toJudgeError(data.error) };

  if (data.analysis_a === null || data.analysis_b === null) return { status: "failed", error: "failed" };
  let verdict: { winner: DebateWinner; scores: DebateScores } | null = null;
  if (data.winner !== null || data.scores !== null) {
    const scores = parseScores(data.scores);
    if (!scores || !data.winner) return { status: "failed", error: "failed" };
    verdict = { winner: data.winner, scores };
  }
  return { status: "done", verdict, analysisA: data.analysis_a, analysisB: data.analysis_b };
}

/** The signed-in student's own grammar tips (RLS returns nothing for anyone else's). */
export async function fetchMyTips(supabase: Client, roleplayId: string, myId: string): Promise<GrammarTip[]> {
  const { data, error } = await supabase
    .from("debate_feedback")
    .select("tips")
    .eq("roleplay_id", roleplayId)
    .eq("user_id", myId)
    .maybeSingle();
  if (error) throw new Error("Could not load your grammar tips.");
  return data ? parseTips(data.tips) : [];
}

export type JudgeRequestResult = { ok: true; status: "done" | "pending" } | { ok: false; error: JudgeError };

/** Asks the server to judge a finished debate. Safe to call more than once: it judges only once. */
export async function requestJudging(roleplayId: string): Promise<JudgeRequestResult> {
  let response: Response;
  try {
    response = await fetch(`/api/debate/${roleplayId}/judge`, { method: "POST" });
  } catch {
    return { ok: false, error: "ai_unavailable" };
  }
  const body: unknown = await response.json().catch(() => null);
  if (isRecord(body) && body.ok === true && (body.status === "done" || body.status === "pending")) {
    return { ok: true, status: body.status };
  }
  const error = isRecord(body) && typeof body.error === "string" ? toJudgeError(body.error) : "failed";
  return { ok: false, error };
}
