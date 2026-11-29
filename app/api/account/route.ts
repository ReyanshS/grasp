import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const PAGE = 100;

function fail(status: number, error: string) {
  return NextResponse.json({ ok: false, error }, { status });
}

/** Every file directly under `folder` in `bucket`, page by page. */
async function listFolder(client: SupabaseClient<Database>, bucket: string, folder: string): Promise<string[]> {
  const paths: string[] = [];
  for (let offset = 0; ; offset += PAGE) {
    const { data, error } = await client.storage.from(bucket).list(folder, { limit: PAGE, offset });
    if (error) throw new Error(`list ${bucket}: ${error.message}`);
    paths.push(...data.filter((f) => f.id !== null).map((f) => `${folder}/${f.name}`));
    if (data.length < PAGE) return paths;
  }
}

async function removeAll(client: SupabaseClient<Database>, bucket: string, paths: readonly string[]) {
  for (let i = 0; i < paths.length; i += PAGE) {
    const { error } = await client.storage.from(bucket).remove(paths.slice(i, i + PAGE));
    if (error) throw new Error(`remove ${bucket}: ${error.message}`);
  }
}

/**
 * Deletes the signed-in student's account: their Storage files, then all their data, then their
 * auth user. Every step is safe to repeat, so if one fails the student can just try again.
 *
 * Who is deleted comes only from the verified session cookie, never from the request body.
 */
export async function DELETE(request: Request) {
  // Only from Grasp's own pages (a cross-site form or script can't trigger this).
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) return fail(403, "forbidden");

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || (body as { confirm?: unknown }).confirm !== "DELETE") {
    return fail(400, "confirm");
  }

  const supabase = await createClient();
  // getUser() asks the auth server, so a forged or expired cookie is rejected here.
  const { data: auth, error: authError } = await supabase.auth.getUser();
  const userId = auth.user?.id;
  if (authError || !userId) return fail(401, "signed-out");

  try {
    const admin = createAdminClient();

    // 1. Daily recording files, with the student's own session (Storage RLS: own folder only).
    await removeAll(supabase, "recordings", await listFolder(supabase, "recordings", userId));

    // 2. Turn files of every roleplay they're in (both people's turns: the roleplay is deleted in
    //    step 3). Listed with their own session (RLS: participants only), then double-checked with
    //    the admin client, because that bucket has no delete policy for students.
    const { data: mine, error: mineError } = await supabase.from("roleplays").select("id");
    if (mineError) throw new Error(`roleplays: ${mineError.message}`);
    const ids = mine.map((r) => r.id);
    if (ids.length > 0) {
      const { data: checked, error: checkError } = await admin
        .from("roleplays")
        .select("id")
        .in("id", ids)
        .or(`user_a.eq.${userId},user_b.eq.${userId}`);
      if (checkError) throw new Error(`roleplays check: ${checkError.message}`);
      for (const { id } of checked) {
        await removeAll(admin, "roleplay-turns", await listFolder(admin, "roleplay-turns", id));
      }
    }

    // 3. All their rows. The function uses auth.uid(), so it can only delete the caller's own data.
    const { error: dataError } = await supabase.rpc("delete_my_account_data");
    if (dataError) throw new Error(`data: ${dataError.message}`);

    // 4. The login itself.
    const { error: userError } = await admin.auth.admin.deleteUser(userId);
    if (userError && userError.status !== 404) throw new Error(`auth user: ${userError.message}`);
  } catch (error) {
    console.error("Account deletion failed:", error instanceof Error ? error.message : error);
    return fail(500, "failed");
  }

  // Clear the session cookies on this device (the session is already gone on the server).
  await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
  // The device still needs the id to clear this account's unsent recordings from its upload queue.
  return NextResponse.json({ ok: true, userId });
}
