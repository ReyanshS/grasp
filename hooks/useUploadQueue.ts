"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";
import { listQueue, processQueue, subscribeToQueue, type QueueSummary } from "@/lib/upload-queue";

/** Items waiting on this device. Re-reads IndexedDB whenever the queue changes (any tab). */
export function useQueuedItems(): QueueSummary[] | null {
  const [items, setItems] = useState<QueueSummary[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    const load = () =>
      void listQueue()
        .then((list) => !cancelled && setItems(list))
        .catch(() => !cancelled && setItems([]));
    load();
    const unsubscribe = subscribeToQueue(load);
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);
  return items;
}

function subscribeOnline(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

export function useOnline(): boolean {
  return useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
}

/** Try uploading now ("Tap to retry"). */
export function retryUploads() {
  return processQueue(createClient());
}
