"use client";

import { useState } from "react";
import { useQueuedItems } from "@/hooks/useUploadQueue";
import type { RoleplayDetail } from "@/lib/roleplay";
import { isQueuedTurn, wasDiscarded, type QueuedTurnSummary } from "@/lib/upload-queue";

function sameIds(a: readonly QueuedTurnSummary[], b: readonly QueuedTurnSummary[]): boolean {
  return a.length === b.length && a.every((item, i) => item.id === b[i]?.id && item.blocked === b[i]?.blocked);
}

/**
 * My turns still on this phone for this roleplay (not yet in the database).
 * null while the queue is loading: until then we don't know if a turn is already waiting,
 * so callers must not show the record button.
 */
export function usePendingTurns(detail: RoleplayDetail, extra: QueuedTurnSummary | null = null): QueuedTurnSummary[] | null {
  const queued = useQueuedItems();
  // Turns seen in the queue. An upload removes a turn from the queue a moment before it arrives
  // from the server, so keep showing it through that gap (instead of the record button flashing back).
  const [held, setHeld] = useState<QueuedTurnSummary[]>([]);

  const saved = new Set(detail.turns.map((t) => t.id));
  const inQueue = (queued ?? [])
    .filter(isQueuedTurn)
    .filter((item) => item.roleplayId === detail.id && item.userId === detail.me.id && !saved.has(item.id));
  const queueIds = new Set(inQueue.map((item) => item.id));
  // A held turn that left the queue was uploaded, unless the student deleted it.
  const stillHeld = held.filter(
    (item) => !saved.has(item.id) && !queueIds.has(item.id) && !item.blocked && !wasDiscarded(item.id),
  );
  const nextHeld = queued === null ? held : [...inQueue, ...stillHeld].sort((a, b) => a.turnIndex - b.turnIndex);
  if (!sameIds(held, nextHeld)) setHeld(nextHeld);

  if (queued === null) return null;

  const mine = [...nextHeld];
  // Just sent from this screen: same gap, covered even if it never showed up in a render.
  if (extra && !saved.has(extra.id) && !mine.some((item) => item.id === extra.id)) mine.push(extra);
  return mine.sort((a, b) => a.turnIndex - b.turnIndex);
}
