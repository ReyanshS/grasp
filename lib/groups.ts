import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

type Client = SupabaseClient<Database>;

export type Group = {
  id: number;
  slug: string;
  name: string;
  language: string;
  welcome: string;
  memberCount: number;
  isMember: boolean;
};

/** Every group (seeded by us; students can't create them), with whether I've joined. */
export async function fetchGroups(supabase: Client): Promise<Group[]> {
  const { data, error } = await supabase.rpc("group_list");
  if (error) throw new Error("Could not load groups.");
  return data.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    language: row.language,
    welcome: row.welcome,
    memberCount: row.member_count,
    isMember: row.is_member,
  }));
}

export async function joinGroup(supabase: Client, slug: string): Promise<void> {
  const { error } = await supabase.rpc("join_group", { p_slug: slug });
  if (error) throw new Error("Could not join the group.");
}

export async function leaveGroup(supabase: Client, slug: string): Promise<void> {
  const { error } = await supabase.rpc("leave_group", { p_slug: slug });
  if (error) throw new Error("Could not leave the group.");
}

export function memberLabel(count: number): string {
  return count === 1 ? "1 member" : `${count} members`;
}
