"use client";

import { useQueuedItems } from "@/hooks/useUploadQueue";
import type { RoleplayDetail } from "@/lib/roleplay";
import { isQueuedTurn, type QueuedTurnSummary } from "@/lib/upload-queue";

/** My turns still on this phone for this roleplay (not yet in the database). */
export function usePendingTurns(detail: RoleplayDetail, extra: QueuedTurnSummary | null = null): QueuedTurnSummary[] {
  const queued = useQueuedItems() ?? [];
  const saved = new Set(detail.turns.map((t) => t.id));
  const mine = queued
    .filter(isQueuedTurn)
    .filter((item) => item.roleplayId === detail.id && item.userId === detail.me.id && !saved.has(item.id));
  // Just sent: keep showing it in the gap between leaving the queue and arriving from the server.
  if (extra && !saved.has(extra.id) && !mine.some((item) => item.id === extra.id)) mine.push(extra);
  return mine.sort((a, b) => a.turnIndex - b.turnIndex);
}
