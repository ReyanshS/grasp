"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { fetchFriendOverview, type FriendOverview } from "@/lib/friends";
import { useLocalDate } from "@/hooks/useProfileStats";

export type FriendsState = {
  /** null while the first load is running (or it failed with nothing loaded). */
  overview: FriendOverview | null;
  error: boolean;
  reload: () => Promise<void>;
};

const FRIENDS_REFRESH_MS = 60_000;

/** Friends + requests for the phone's own date (for the "spoke today" ring). */
export function useFriends(): FriendsState {
  const localDate = useLocalDate();
  const [overview, setOverview] = useState<FriendOverview | null>(null);
  const [error, setError] = useState(false);

  const reload = useCallback(async () => {
    if (!localDate) return;
    try {
      setOverview(await fetchFriendOverview(createClient(), localDate));
      setError(false);
    } catch {
      setError(true);
    }
  }, [localDate]);

  // Fetch on mount and whenever the app comes back to the front.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
    const onVisible = () => document.visibilityState === "visible" && void reload();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [reload]);

  // Live: friend requests and accepts arrive instantly (Realtime, RLS-checked: only friendships the
  // student is in). Only INSERT/UPDATE: DELETE events can't be filtered by RLS. The "spoke today"
  // rings come from friends' recordings, which aren't readable live, so they refresh every minute.
  useEffect(() => {
    const supabase = createClient();
    const refresh = () => void reload();
    const channel = supabase
      .channel(`friends:${crypto.randomUUID()}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "friendships" }, refresh)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "friendships" }, refresh)
      .subscribe();
    const timer = setInterval(() => document.visibilityState === "visible" && refresh(), FRIENDS_REFRESH_MS);
    return () => {
      clearInterval(timer);
      void supabase.removeChannel(channel);
    };
  }, [reload]);

  return { overview, error, reload };
}
