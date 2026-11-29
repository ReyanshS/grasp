"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useQueuedItems } from "@/hooks/useUploadQueue";
import { isQueuedRecording, wasDiscarded, type QueuedRecordingSummary } from "@/lib/upload-queue";

function sameIds(a: readonly QueuedRecordingSummary[], b: readonly QueuedRecordingSummary[]): boolean {
  return a.length === b.length && a.every((item, i) => item.id === b[i]?.id);
}

/**
 * Daily recordings on this phone that the server list (`savedIds`) doesn't have yet, newest first.
 * null while the queue is loading, so callers don't show "No recordings yet" too early.
 *
 * When one finishes uploading it leaves the queue before the server list knows about it, so it's
 * kept here until the refreshed server list includes it (and a refresh is asked for).
 */
export function usePendingRecordings(savedIds: ReadonlySet<string>): QueuedRecordingSummary[] | null {
  const router = useRouter();
  const queued = useQueuedItems();
  const [held, setHeld] = useState<QueuedRecordingSummary[]>([]);

  const inQueue = (queued ?? []).filter(isQueuedRecording).filter((item) => !savedIds.has(item.id));
  const queueIds = new Set(inQueue.map((item) => item.id));
  const uploaded = held.filter((item) => !savedIds.has(item.id) && !queueIds.has(item.id) && !wasDiscarded(item.id));
  const nextHeld = queued === null ? held : [...inQueue, ...uploaded].sort((a, b) => b.createdAt - a.createdAt);
  if (!sameIds(held, nextHeld)) setHeld(nextHeld);

  // Something uploaded: fetch the server list again so it shows up there.
  const waitingForServer = uploaded.length;
  useEffect(() => {
    if (waitingForServer > 0) router.refresh();
  }, [waitingForServer, router]);

  return queued === null ? null : nextHeld;
}
