"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { fetchGroups, type Group } from "@/lib/groups";

export type GroupsState = {
  /** null while the first load runs (or it failed with nothing loaded). */
  groups: Group[] | null;
  error: boolean;
  reload: () => Promise<void>;
  /** Replace one group locally after join / leave. */
  update: (slug: string, change: Partial<Group>) => void;
};

export function useGroups(): GroupsState {
  const [groups, setGroups] = useState<Group[] | null>(null);
  const [error, setError] = useState(false);

  const reload = useCallback(async () => {
    try {
      setGroups(await fetchGroups(createClient()));
      setError(false);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);

  const update = useCallback((slug: string, change: Partial<Group>) => {
    setGroups((current) => current?.map((g) => (g.slug === slug ? { ...g, ...change } : g)) ?? current);
  }, []);

  return { groups, error, reload, update };
}
