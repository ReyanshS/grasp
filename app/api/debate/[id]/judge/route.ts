import { NextResponse } from "next/server";
import { GroqError, GroqNotConfiguredError } from "@/lib/ai/groq";
import { judgeRoleplay, type JudgeInput } from "@/lib/ai/judge";
import { transcribeTurn } from "@/lib/ai/transcribe";
import { PENDING_STALE_MS, type DebateSide, type JudgeError } from "@/lib/debate";
import { isUuid } from "@/lib/roleplay";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

// Up to 6 turns to transcribe, then one judging call.
export const maxDuration = 60;

function fail(status: number, error: JudgeError | "forbidden" | "signed-out" | "not-found" | "not-judged" | "not-finished") {
  return NextResponse.json({ ok: false, error }, { status });
}

/**
 * AI feedback on a finished roleplay whose two students both agreed to it (`ai_judge`).
 * Debates get rubric scores + a winner + feedback; regular scenes get feedback only.
 *
 * Privacy: who is asking comes only from the verified session. Turns and audio are read with the
 * student's own session (RLS: participants only), so this route can't read a debate they aren't in.
 * The secret key is used only to write the results, which students can't write themselves.
 * Transcripts are used for judging and then dropped: they're never stored or logged.
 *
 * Safe to call more than once (both students' recap screens call it): a `pending` row is claimed
 * first, so each debate is judged once. A failed or stuck attempt can be claimed again.
 */
export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  // Only from Grasp's own pages.
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) return fail(403, "forbidden");

  const { id } = await ctx.params;
  if (!isUuid(id)) return fail(404, "not-found");

  const supabase = await createClient();
  // getUser() asks the auth server, so a forged or expired cookie is rejected here.
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) return fail(401, "signed-out");

  // RLS returns the roleplay only to its two participants.
  const { data: roleplay, error: roleplayError } = await supabase
    .from("roleplays")
    .select("id, status, ai_judge, scenes(title, kind, goal, level, role_a, role_a_brief, role_b, role_b_brief)")
    .eq("id", id)
    .maybeSingle();
  if (roleplayError) return fail(500, "failed");
  if (!roleplay || !roleplay.scenes) return fail(404, "not-found");
  if (!roleplay.ai_judge) return fail(400, "not-judged");
  if (roleplay.status !== "finished") return fail(409, "not-finished");

  const { data: existing } = await supabase.from("debate_results").select("status").eq("roleplay_id", id).maybeSingle();
  if (existing?.status === "done") return NextResponse.json({ ok: true, status: "done" });

  let admin: ReturnType<typeof createAdminClient>;
  try {
    admin = createAdminClient();
  } catch (error) {
    console.error("Debate judge:", error instanceof Error ? error.message : error);
    return fail(500, "not_configured");
  }

  // ---- claim it (only one judging run per debate) ----
  const now = new Date();
  const { data: inserted, error: insertError } = await admin
    .from("debate_results")
    .upsert({ roleplay_id: id, status: "pending" }, { onConflict: "roleplay_id", ignoreDuplicates: true })
    .select("roleplay_id");
  if (insertError) return fail(500, "failed");
  if (inserted.length === 0) {
    const staleBefore = new Date(now.getTime() - PENDING_STALE_MS).toISOString();
    const { data: reclaimed, error: reclaimError } = await admin
      .from("debate_results")
      .update({ status: "pending", error: null, updated_at: now.toISOString() })
      .eq("roleplay_id", id)
      .or(`status.eq.failed,and(status.eq.pending,updated_at.lt.${staleBefore})`)
      .select("roleplay_id");
    if (reclaimError) return fail(500, "failed");
    // Someone else is judging it right now (or it just finished).
    if (reclaimed.length === 0) return NextResponse.json({ ok: true, status: "pending" });
  }

  const markFailed = async (error: JudgeError) => {
    await admin
      .from("debate_results")
      .update({ status: "failed", error, updated_at: new Date().toISOString() })
      .eq("roleplay_id", id);
  };

  try {
    const { data: turns, error: turnsError } = await supabase
      .from("roleplay_turns")
      .select("speaker_id, turn_index, storage_path, mime_type")
      .eq("roleplay_id", id)
      .order("turn_index");
    if (turnsError) throw new Error(`turns: ${turnsError.message}`);

    // A side that never spoke (the scene was ended early) can't be judged fairly.
    const sideOf = (turnIndex: number): DebateSide => (turnIndex % 2 === 0 ? "a" : "b");
    if (!turns.some((t) => sideOf(t.turn_index) === "a") || !turns.some((t) => sideOf(t.turn_index) === "b")) {
      await markFailed("too_short");
      return fail(422, "too_short");
    }

    // Audio with the student's own session (Storage RLS: participants read turn files).
    const transcribed = await Promise.all(
      turns.map(async (t) => {
        const { data: audio, error } = await supabase.storage.from("roleplay-turns").download(t.storage_path);
        if (error || !audio) throw new Error(`download turn ${t.turn_index}: ${error?.message ?? "empty"}`);
        return { turnIndex: t.turn_index, side: sideOf(t.turn_index), transcript: await transcribeTurn(audio, t.mime_type) };
      }),
    );

    const scene = roleplay.scenes;
    const input: JudgeInput = {
      mode: scene.kind === "debate" ? "debate" : "feedback",
      title: scene.title,
      goal: scene.goal,
      level: scene.level,
      sides: {
        a: { role: scene.role_a, brief: scene.role_a_brief },
        b: { role: scene.role_b, brief: scene.role_b_brief },
      },
      turns: transcribed,
    };
    const judgment = await judgeRoleplay(input);

    // The participants' ids, from the database (not the request), for their private tips.
    const { data: people, error: peopleError } = await admin
      .from("roleplays")
      .select("user_a, user_b")
      .eq("id", id)
      .single();
    if (peopleError) throw new Error(`participants: ${peopleError.message}`);

    const toRow = (tips: typeof judgment.tips.a) =>
      tips.map((t) => ({ said: t.said, better: t.better, why: t.why, turn_index: t.turnIndex }));

    // Tips first, so they exist by the time "done" reaches the recap screens.
    const { error: tipsError } = await admin.from("debate_feedback").upsert([
      { roleplay_id: id, user_id: people.user_a, tips: toRow(judgment.tips.a) },
      { roleplay_id: id, user_id: people.user_b, tips: toRow(judgment.tips.b) },
    ]);
    if (tipsError) throw new Error(`tips: ${tipsError.message}`);

    const { error: resultError } = await admin
      .from("debate_results")
      .update({
        status: "done",
        // Null for regular scenes (feedback only).
        winner: judgment.verdict?.winner ?? null,
        scores: judgment.verdict?.scores ?? null,
        analysis_a: judgment.analysis.a,
        analysis_b: judgment.analysis.b,
        error: null,
        updated_at: new Date().toISOString(),
      })
      .eq("roleplay_id", id);
    if (resultError) throw new Error(`result: ${resultError.message}`);

    return NextResponse.json({ ok: true, status: "done" });
  } catch (error) {
    // Log the reason only: never the transcript or anything the students said.
    console.error("Debate judge failed:", error instanceof Error ? error.message : error);
    const reason: JudgeError =
      error instanceof GroqNotConfiguredError
        ? "not_configured"
        : error instanceof GroqError && error.retryable
          ? "ai_unavailable"
          : "failed";
    await markFailed(reason).catch(() => undefined);
    return fail(reason === "ai_unavailable" ? 503 : 500, reason);
  }
}
