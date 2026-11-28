"use client";

import { useEffect } from "react";
import { retryUploads, useQueuedItems } from "@/hooks/useUploadQueue";

const RETRY_EVERY_MS = 30_000;

/**
 * Mounted once in the root layout. Retries uploads when the app opens, when the connection
 * comes back, when the app returns to the foreground, and every 30 s while anything is waiting.
 */
export function UploadQueueRunner() {
  const items = useQueuedItems();
  const waiting = (items?.length ?? 0) > 0;

  useEffect(() => {
    const run = () => {
      if (navigator.onLine) void retryUploads().catch(() => undefined);
    };
    run();
    const onVisible = () => document.visibilityState === "visible" && run();
    window.addEventListener("online", run);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("online", run);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => navigator.onLine && void retryUploads().catch(() => undefined), RETRY_EVERY_MS);
    return () => clearInterval(timer);
  }, [waiting]);

  return null;
}
