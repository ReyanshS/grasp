import { NextResponse } from "next/server";
import { firstName } from "@/lib/friends";
import { claimOnce, sendPush, type PushPayload } from "@/lib/push/send";
import { isSameOrigin } from "@/lib/push/request";
import { isUuid } from "@/lib/roleplay";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

function json(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status });
}

/**
 * Tells the partner it's their move in a roleplay or debate. Called by the student who just acted
 * (sent an invite, accepted one, or sent a turn). The server works out what happened from the
 * database, never from the request, so a call can only ever notify the real next speaker, once:
 *   * invited, caller is the inviter        -> "X invited you"         (key invite:<id>)
 *   * active, it's the partner's turn, 0 turns -> "X accepted, your turn" (key turn:<id>:0)
 *   * active, it's the partner's turn, n turns -> "X replied, your turn"  (key turn:<id>:<n>)
 * Anything else does nothing. Safe to call again: each key is sent at most once.
 */
export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(request)) return json(403, { ok: false });
  const { id } = await ctx.params;
  if (!isUuid(id)) return json(404, { ok: false });

  const supabase = await createClient();
  const { data: auth, error: authError } = await supabase.auth.getUser();
  const me = auth.user?.id;
  if (authError || !me) return json(401, { ok: false });

  // RLS: only the two participants can read it.
  const { data: rp, error } = await supabase
    .from("roleplays")
    .select("id, status, user_a, user_b, current_turn_user, scenes(title, kind)")
    .eq("id", id)
    .maybeSingle();
  if (error) return json(500, { ok: false });
  if (!rp || !rp.scenes) return json(404, { ok: false });

  const partner = rp.user_a === me ? rp.user_b : rp.user_a;
  const title = rp.scenes.title;
  const isDebate = rp.scenes.kind === "debate";

  let key: string;
  let kind: "invite" | "accepted" | "turn";
  if (rp.status === "invited" && rp.user_a === me) {
    key = `invite:${id}`;
    kind = "invite";
  } else if (rp.status === "active" && rp.current_turn_user === partner) {
    const { count, error: countError } = await supabase
      .from("roleplay_turns")
      .select("id", { count: "exact", head: true })
      .eq("roleplay_id", id);
    if (countError || count === null) return json(500, { ok: false });
    key = `turn:${id}:${count}`;
    kind = count === 0 ? "accepted" : "turn";
  } else {
    return json(200, { ok: true, sent: 0 });
  }

  const { data: profile } = await supabase.from("profiles").select("display_name").eq("id", me).single();
  const name = firstName(profile?.display_name ?? "Your friend");

  const payload: PushPayload = {
    title: kind === "invite" ? (isDebate ? "Debate invite" : "Roleplay invite") : "Your turn",
    body:
      kind === "invite"
        ? `${name} invited you to ${isDebate ? "debate" : "act out"} "${title}".`
        : kind === "accepted"
          ? `${name} accepted "${title}". You go first.`
          : `${name} replied in "${title}".`,
    url: `/roleplay/${id}`,
    tag: `roleplay:${id}`,
  };

  try {
    const admin = createAdminClient();
    const fresh = await claimOnce(admin, [key]);
    if (!fresh.has(key)) return json(200, { ok: true, sent: 0 });
    const sent = await sendPush(admin, [partner], payload);
    return json(200, { ok: true, sent });
  } catch (err) {
    console.error("Notify roleplay failed:", err instanceof Error ? err.message : err);
    return json(500, { ok: false });
  }
}
