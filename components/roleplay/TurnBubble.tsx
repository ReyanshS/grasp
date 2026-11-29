"use client";

import { useState } from "react";
import { AlertCircle, Clock } from "lucide-react";
import { retryUploads } from "@/hooks/useUploadQueue";
import { useLocalBlobUrl } from "@/hooks/useLocalBlobUrl";
import { removeFromQueue, type QueuedTurnSummary } from "@/lib/upload-queue";
import { AudioPlayer } from "@/components/audio/AudioPlayer";
import { Avatar } from "@/components/ui/Avatar";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";

type TurnBubbleProps = {
  id: string;
  mine: boolean;
  src: string | null;
  durationMs: number;
  /** 1-based. */
  turnNumber: number;
  totalTurns: number;
  partnerName: string;
  /** Fade in and rise 8px (a turn that just arrived). */
  animate?: boolean;
  /** Status line under the bubble (queued turns). */
  status?: React.ReactNode;
};

/**
 * Chat-style audio bubble. Partner: left, surface-soft, avatar outside, 4px bottom-left tail.
 * Mine: right, ink fill (not Ember), turn number above the player, 4px bottom-right tail.
 */
export function TurnBubble({ id, mine, src, durationMs, turnNumber, totalTurns, partnerName, animate, status }: TurnBubbleProps) {
  const label = `turn ${turnNumber} of ${totalTurns}, ${mine ? "you" : partnerName}`;
  return (
    <li className={`flex flex-col ${mine ? "items-end" : "items-start"} ${animate ? "animate-bubble-in" : ""}`}>
      <div className={`flex w-full items-end gap-sm ${mine ? "justify-end" : "justify-start"}`}>
        {!mine && <Avatar name={partnerName} size="sm" />}
        <div
          className={`flex w-[78%] flex-col gap-xs px-md py-[10px] ${
            mine ? "rounded-md rounded-br-xs bg-ink text-on-ink" : "rounded-md rounded-bl-xs bg-surface-soft text-ink"
          }`}
        >
          <p className={`text-caption-sm ${mine ? "text-on-ink" : "text-muted"}`}>
            {mine ? `Turn ${turnNumber} of ${totalTurns}` : `${partnerName} · Turn ${turnNumber}`}
          </p>
          <AudioPlayer id={id} src={src} durationMs={durationMs} tone={mine ? "ink" : "default"} label={label} />
        </div>
      </div>
      {status && <div className="mt-xxs">{status}</div>}
    </li>
  );
}

/**
 * My turn that's still on this phone: "Sending…", "Tap to retry", or (if it can never be sent)
 * a note plus Delete. It is never removed without the student choosing to.
 */
export function PendingTurnBubble({
  item,
  totalTurns,
  partnerName,
}: {
  item: QueuedTurnSummary;
  totalTurns: number;
  partnerName: string;
}) {
  const src = useLocalBlobUrl(item.id);
  const [retrying, setRetrying] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  let status: React.ReactNode;
  if (item.blocked) {
    status = (
      <div className="flex max-w-[78%] flex-col items-end text-right">
        <p className="flex items-center gap-xs text-caption-sm text-ink">
          <AlertCircle aria-hidden size={22} strokeWidth={1.75} className="shrink-0 text-error" />
          Not sent. The scene moved on before it uploaded.
        </p>
        <Button variant="destructive" className="-mr-sm" onClick={() => setConfirmDelete(true)}>
          Delete
        </Button>
        <BottomSheet open={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete this turn?">
          <p className="text-body-md text-body">It was never sent, and it&apos;s only on this phone. Deleting it can&apos;t be undone.</p>
          <div className="mt-lg flex flex-col gap-sm">
            <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
              Keep it
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setConfirmDelete(false);
                void removeFromQueue(item.id);
              }}
            >
              Delete
            </Button>
          </div>
        </BottomSheet>
      </div>
    );
  } else if (item.attempts > 0) {
    status = (
      <button
        type="button"
        disabled={retrying}
        onClick={() => {
          setRetrying(true);
          void retryUploads().finally(() => setRetrying(false));
        }}
        className="flex min-h-touch-min items-center gap-xs text-caption-sm text-ink"
      >
        <AlertCircle aria-hidden size={22} strokeWidth={1.75} className="text-error" />
        {retrying ? "Retrying…" : "Didn't send. Tap to retry"}
      </button>
    );
  } else {
    status = (
      <p className="flex items-center gap-xs text-caption-sm text-muted" role="status">
        <Clock aria-hidden size={22} strokeWidth={1.75} />
        Sending…
      </p>
    );
  }

  return (
    <TurnBubble
        id={item.id}
        mine
        src={src}
        durationMs={item.durationMs}
        turnNumber={item.turnIndex + 1}
        totalTurns={totalTurns}
        partnerName={partnerName}
        status={status}
      />
  );
}
