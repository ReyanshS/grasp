"use client";

import { useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";

type Options = {
  /** Only this roleplay (turn screen). Omit for every roleplay the student is in (inbox, badge). */
  roleplayId?: string;
};

/**
 * Calls `onChange` when a roleplay the student is in changes (invite answered, turn passed,
 * scene ended) or, with `roleplayId`, when a new turn arrives. RLS decides which rows each
 * subscriber receives, so nobody hears about other people's roleplays.
 *
 * Also fires when the app comes back to the front or back online, in case an event was missed.
 */
export function useRoleplayRealtime(onChange: () => void, { roleplayId }: Options = {}) {
  const callback = useRef(onChange);
  useEffect(() => {
    callback.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const supabase = createClient();
    const fire = () => callback.current();
    // Unique name: several screens (badge + inbox) can listen at once.
    const channel = supabase.channel(`roleplay:${roleplayId ?? "mine"}:${crypto.randomUUID()}`);

    channel.on(
      "postgres_changes",
      { event: "*", schema: "public", table: "roleplays", ...(roleplayId ? { filter: `id=eq.${roleplayId}` } : {}) },
      fire,
    );
    if (roleplayId) {
      channel.on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "roleplay_turns", filter: `roleplay_id=eq.${roleplayId}` },
        fire,
      );
    }
    // Re-sync once the database listener is live (it starts a moment after SUBSCRIBED; anything
    // sent before that, or while we were disconnected, is fetched now instead of missed).
    channel.on("system", {}, (message: { extension?: string; status?: string }) => {
      if (message.extension === "postgres_changes" && message.status === "ok") fire();
    });
    channel.subscribe();

    const onVisible = () => document.visibilityState === "visible" && fire();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", fire);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", fire);
      void supabase.removeChannel(channel);
    };
  }, [roleplayId]);
}
