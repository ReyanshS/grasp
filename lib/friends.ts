import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

type Client = SupabaseClient<Database>;

export type Person = {
  friendshipId: string;
  userId: string;
  username: string;
  displayName: string;
  /** Accepted friends only: saved a recording or sent a roleplay turn on the viewer's date. */
  spokeToday: boolean;
};

export type FriendOverview = {
  friends: Person[];
  incoming: Person[];
  outgoing: Person[];
};

/** Friends, received requests and sent requests for the signed-in student. */
export async function fetchFriendOverview(supabase: Client, localDate: string): Promise<FriendOverview> {
  const { data, error } = await supabase.rpc("friend_overview", { p_local_date: localDate });
  if (error) throw new Error("Could not load friends.");

  const overview: FriendOverview = { friends: [], incoming: [], outgoing: [] };
  for (const row of data) {
    const person: Person = {
      friendshipId: row.friendship_id,
      userId: row.user_id,
      username: row.username,
      displayName: row.display_name,
      spokeToday: row.spoke_today,
    };
    if (row.kind === "friend") overview.friends.push(person);
    else if (row.kind === "incoming") overview.incoming.push(person);
    else if (row.kind === "outgoing") overview.outgoing.push(person);
  }
  // Friends who spoke today first (like a stories row), then by name.
  overview.friends.sort(
    (a, b) => Number(b.spokeToday) - Number(a.spokeToday) || a.displayName.localeCompare(b.displayName),
  );
  return overview;
}

export type Relation = "self" | "friends" | "sent" | "received" | "none";

export type LookupResult = { username: string; displayName: string; relation: Relation };

function isRelation(value: string): value is Relation {
  return ["self", "friends", "sent", "received", "none"].includes(value);
}

/** One exact username, or null if nobody has it. */
export async function lookupUsername(supabase: Client, username: string): Promise<LookupResult | null> {
  const { data, error } = await supabase.rpc("lookup_username", { p_username: username });
  if (error) throw new Error("Could not look up that username.");
  const row = data[0];
  if (!row) return null;
  return { username: row.username, displayName: row.display_name, relation: isRelation(row.relation) ? row.relation : "none" };
}

export type SendResult = "sent" | "accepted" | "already_sent" | "already_friends" | "not_found" | "self" | "too_many";

const SEND_RESULTS: readonly SendResult[] = ["sent", "accepted", "already_sent", "already_friends", "not_found", "self", "too_many"];

export async function sendFriendRequest(supabase: Client, username: string): Promise<SendResult> {
  const { data, error } = await supabase.rpc("send_friend_request", { p_username: username });
  if (error) throw new Error("Could not send the request.");
  const result = SEND_RESULTS.find((value) => value === data);
  if (!result) throw new Error("Could not send the request.");
  return result;
}

/** Accept or decline a request sent to you. */
export async function respondToRequest(supabase: Client, friendshipId: string, accept: boolean): Promise<void> {
  const { error } = await supabase.rpc("respond_to_friend_request", { request_id: friendshipId, accept });
  if (error) throw new Error("Could not answer the request.");
}

/** Remove a friend, or cancel a request you sent. RLS decides which rows you may delete. */
export async function removeFriendship(supabase: Client, friendshipId: string): Promise<void> {
  const { error, count } = await supabase.from("friendships").delete({ count: "exact" }).eq("id", friendshipId);
  if (error || count === 0) throw new Error("Could not remove.");
}

export function firstName(displayName: string): string {
  return displayName.trim().split(/\s+/)[0] ?? displayName;
}
