"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { fetchInbox, fetchNeedsMeCount, fetchRoleplay, type InboxItem, type RoleplayDetail } from "@/lib/roleplay";
import { useRoleplayRealtime } from "@/hooks/useRoleplayRealtime";

/** One roleplay, kept live: refetched (with fresh signed URLs) whenever a turn or status change arrives. */
export function useRoleplay(initial: RoleplayDetail) {
  const [detail, setDetail] = useState(initial);
  const [error, setError] = useState(false);

  const reload = useCallback(async () => {
    try {
      const next = await fetchRoleplay(createClient(), initial.id, initial.me.id);
      if (next) setDetail(next);
      setError(false);
    } catch {
      setError(true);
    }
  }, [initial.id, initial.me.id]);

  useRoleplayRealtime(reload, { roleplayId: initial.id });
  return { detail, error, reload };
}

/** The inbox, kept live. null until the first load finishes. */
export function useRoleplayInbox() {
  const [items, setItems] = useState<InboxItem[] | null>(null);
  const [error, setError] = useState(false);

  const reload = useCallback(async () => {
    try {
      setItems(await fetchInbox(createClient()));
      setError(false);
    } catch {
      setError(true);
    }
  }, []);

  // Load now (don't wait for Realtime to connect), then again on every change.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);
  useRoleplayRealtime(reload);
  return { items, error, reload };
}

/** Tab-bar badge: starts from the server's count, then follows Realtime. */
export function useNeedsMeCount(initial: number): number {
  const [count, setCount] = useState(initial);
  const reload = useCallback(async () => {
    try {
      setCount(await fetchNeedsMeCount(createClient()));
    } catch {
      // Keep the last known count.
    }
  }, []);
  useRoleplayRealtime(reload);
  return count;
}
