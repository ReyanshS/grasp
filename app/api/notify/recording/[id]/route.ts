import { NextResponse } from "next/server";
import { firstName } from "@/lib/friends";
import { claimOnce, sendPush } from "@/lib/push/send";
import { isSameOrigin } from "@/lib/push/request";
import { isUuid } from "@/lib/roleplay";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

function json(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status });
}

/**
 * Tells group members that someone shared a new answer in their group. Called by the author after
 * saving (or after adding a group later). Only the recording's owner can trigger it, only for the
 * groups it's really shared with, never to anyone in a block with the author, and at most once per
 * group per member per day (key group:<group>:<member>:<UTC date>), so a busy group isn't noisy.
 * Posts shared only with Everyone don't notify anyone.
 */
export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(request)) return json(403, { ok: false });
  const { id } = await ctx.params;
  if (!isUuid(id)) return json(404, { ok: false });

  const supabase = await createClient();
  const { data: auth, error: authError } = await supabase.auth.getUser();
  const me = auth.user?.id;
  if (authError || !me) return json(401, { ok: false });

  // RLS: students read only their own recordings, so this also proves ownership.
  const { data: rec, error } = await supabase
    .from("recordings")
    .select("id, user_id, hidden_at")
    .eq("id", id)
    .maybeSingle();
  if (error) return json(500, { ok: false });
  if (!rec || rec.user_id !== me) return json(404, { ok: false });
  if (rec.hidden_at) return json(200, { ok: true, sent: 0 });

  try {
    const admin = createAdminClient();

    const { data: shared, error: sharedError } = await admin
      .from("recording_groups")
      .select("group_id, groups(name, slug)")
      .eq("recording_id", id);
    if (sharedError) throw new Error(`recording_groups: ${sharedError.message}`);
    if (shared.length === 0) return json(200, { ok: true, sent: 0 });

    const groupIds = shared.map((s) => s.group_id);
    const [members, blocks, profile] = await Promise.all([
      admin.from("group_members").select("group_id, user_id").in("group_id", groupIds).neq("user_id", me),
      admin.from("blocks").select("blocker_id, blocked_id").or(`blocker_id.eq.${me},blocked_id.eq.${me}`),
      admin.from("profiles").select("display_name").eq("id", me).single(),
    ]);
    if (members.error) throw new Error(`group_members: ${members.error.message}`);
    if (blocks.error) throw new Error(`blocks: ${blocks.error.message}`);

    const blocked = new Set(blocks.data.map((b) => (b.blocker_id === me ? b.blocked_id : b.blocker_id)));
    const name = firstName(profile.data?.display_name ?? "Someone");
    const day = new Date().toISOString().slice(0, 10);

    let sent = 0;
    for (const group of shared) {
      if (!group.groups) continue;
      const recipients = members.data
        .filter((m) => m.group_id === group.group_id && !blocked.has(m.user_id))
        .map((m) => m.user_id);
      const keyFor = (userId: string) => `group:${group.group_id}:${userId}:${day}`;
      const fresh = await claimOnce(admin, recipients.map(keyFor));
      const toNotify = recipients.filter((userId) => fresh.has(keyFor(userId)));
      sent += await sendPush(admin, toNotify, {
        title: group.groups.name,
        body: `${name} shared a new answer.`,
        url: `/groups/${group.groups.slug}`,
        tag: `group:${group.group_id}`,
      });
    }
    return json(200, { ok: true, sent });
  } catch (err) {
    console.error("Notify recording failed:", err instanceof Error ? err.message : err);
    return json(500, { ok: false });
  }
}
