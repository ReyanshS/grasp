"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useRoleplayRealtime } from "@/hooks/useRoleplayRealtime";
import { firstName } from "@/lib/friends";
import { acknowledgeEnd, fetchUnseenEndings, type UnseenEnding } from "@/lib/roleplay";
import { createClient } from "@/lib/supabase/client";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";

// The recap acknowledges on its own; it calls this so the notice drops that scene right away.
const listeners = new Set<() => void>();
export function notifyEndingsChanged() {
  listeners.forEach((listener) => listener());
}

/**
 * Mounted once in the tab layout. When a friend ends a scene early, the other person is told
 * with a bottom sheet: live (Realtime) if they're in the app, or the next time they open it.
 * Shown once per scene; scenes ended by unfriending never appear here.
 */
export function EndedNotice() {
  const pathname = usePathname();
  const [items, setItems] = useState<UnseenEnding[]>([]);

  const reload = useCallback(async () => {
    try {
      setItems(await fetchUnseenEndings(createClient()));
    } catch {
      // Not critical: it will show next time.
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
    const listener = () => void reload();
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, [reload]);
  useRoleplayRealtime(reload);

  // Skip a scene whose recap is on screen (it shows its own banner).
  const current = items.find((item) => pathname !== `/roleplay/${item.id}/recap`) ?? null;

  function dismiss(id: string) {
    setItems((list) => list.filter((item) => item.id !== id));
    void acknowledgeEnd(createClient(), id).catch(() => undefined);
  }

  return (
    <BottomSheet open={current !== null} onClose={() => current && dismiss(current.id)} title="Scene ended">
      {current && (
        <>
          <p className="text-body-md text-body">
            {firstName(current.partnerName)} ended &ldquo;{current.sceneTitle}&rdquo;. You can still listen to every turn
            in the recap.
          </p>
          <div className="mt-lg flex flex-col gap-sm">
            <Link
              href={`/roleplay/${current.id}/recap`}
              onClick={() => dismiss(current.id)}
              className="inline-flex h-xxl w-full items-center justify-center rounded-sm bg-surface-strong px-lg text-button-md text-ink"
            >
              Listen to recap
            </Link>
            <Button variant="tertiary" onClick={() => dismiss(current.id)}>
              OK
            </Button>
          </div>
        </>
      )}
    </BottomSheet>
  );
}
