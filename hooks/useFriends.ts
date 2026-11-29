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

  return { overview, error, reload };
}
