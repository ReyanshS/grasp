"use client";

import { useCallback, useEffect, useRef } from "react";
import { PUSH_EVENT } from "@/hooks/useFeed";
import { useRoleplayRealtime } from "@/hooks/useRoleplayRealtime";
import { firstName } from "@/lib/friends";
import { fetchInbox, type InboxItem } from "@/lib/roleplay";
import { createClient } from "@/lib/supabase/client";
import { showToast } from "@/components/ui/Toast";

function alertText(item: InboxItem): string {
  const name = firstName(item.partnerName);
  if (item.status === "invited") return `${name} invited you to "${item.sceneTitle}".`;
  if (item.turnsDone === 0) return `${name} accepted "${item.sceneTitle}". You go first.`;
  return `Your turn: ${name} replied in "${item.sceneTitle}".`;
}

/**
 * Live, in-app (works with notifications off, and offline on the local stack):
 *   * a toast when it becomes the student's turn, or an invite arrives, while Grasp is open;
 *   * pushes that arrive while Grasp is open are passed to open screens (feeds check for new posts).
 * Mounted with the tab bar.
 */
export function LiveUpdates() {
  // Roleplays already waiting on the student. null until the first load (no toasts for old ones).
  const known = useRef<Set<string> | null>(null);

  const check = useCallback(async () => {
    let items: InboxItem[];
    try {
      items = await fetchInbox(createClient());
    } catch {
      return;
    }
    const waiting = items.filter((i) => i.needsMe && i.status !== "finished");
    const before = known.current;
    known.current = new Set(waiting.map((i) => i.id));
    if (!before) return;
    const fresh = waiting.filter((i) => !before.has(i.id));
    // One toast: the newest. The badge and inbox show the rest.
    const newest = fresh[0];
    if (newest) showToast(alertText(newest));
  }, []);

  useRoleplayRealtime(check);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const onMessage = (event: MessageEvent<unknown>) => {
      const data = event.data;
      if (typeof data === "object" && data !== null && (data as { type?: unknown }).type === "grasp:push") {
        window.dispatchEvent(new Event(PUSH_EVENT));
      }
    };
    navigator.serviceWorker.addEventListener("message", onMessage);
    return () => navigator.serviceWorker.removeEventListener("message", onMessage);
  }, []);

  return null;
}
