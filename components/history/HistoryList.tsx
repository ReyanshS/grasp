"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertCircle, ChevronRight, Clock, Mic } from "lucide-react";
import { retryUploads, useQueuedItems } from "@/hooks/useUploadQueue";
import { useLocalBlobUrl } from "@/hooks/useLocalBlobUrl";
import type { SavedRecording } from "@/lib/recordings";
import { isQueuedRecording, type QueuedRecordingSummary } from "@/lib/upload-queue";
import { visibilityLabel } from "@/lib/feed";
import { formatLocalDate } from "@/lib/format";
import { AudioPlayer } from "@/components/audio/AudioPlayer";
import { EmptyState } from "@/components/EmptyState";
import { ShareSettings } from "@/components/record/ShareSettings";
import { BottomSheet } from "@/components/ui/BottomSheet";

function Row({ date, prompt, children }: { date: string; prompt: string; children: React.ReactNode }) {
  return (
    <li className="flex min-h-[64px] flex-col gap-sm px-base py-md">
      <div>
        <p className="text-caption-sm text-muted">{formatLocalDate(date, { weekday: "short", month: "short", day: "numeric" })}</p>
        <p className="mt-xxs line-clamp-2 text-title-sm text-ink">{prompt}</p>
      </div>
      {children}
    </li>
  );
}

function PendingRow({ item }: { item: QueuedRecordingSummary }) {
  const src = useLocalBlobUrl(item.id);
  const [retrying, setRetrying] = useState(false);
  const failed = item.attempts > 0;
  return (
    <Row date={item.localDate} prompt={item.promptText}>
      <AudioPlayer id={item.id} src={src} durationMs={item.durationMs} label={`your answer: ${item.promptText}`} />
      {failed ? (
        <button
          type="button"
          disabled={retrying}
          onClick={() => {
            setRetrying(true);
            void retryUploads().finally(() => setRetrying(false));
          }}
          className="-my-sm flex min-h-touch-min items-center gap-xs self-start text-caption-sm text-ink"
        >
          <AlertCircle aria-hidden size={16} strokeWidth={1.75} className="text-error" />
          {retrying ? "Retrying…" : "Didn't upload. Tap to retry"}
        </button>
      ) : (
        <p className="flex items-center gap-xs text-caption-sm text-muted">
          <Clock aria-hidden size={16} strokeWidth={1.75} />
          Waiting to upload
        </p>
      )}
    </Row>
  );
}

/** Saved recordings plus anything still waiting on this phone (shown first). */
export function HistoryList({ recordings: initial }: { recordings: readonly SavedRecording[] }) {
  const [recordings, setRecordings] = useState(initial);
  const [shareId, setShareId] = useState<string | null>(null);
  const sharing = recordings.find((r) => r.id === shareId) ?? null;
  const queued = useQueuedItems() ?? [];
  const savedIds = new Set(recordings.map((r) => r.id));
  const pending = queued.filter(isQueuedRecording).filter((item) => !savedIds.has(item.id));

  if (pending.length === 0 && recordings.length === 0) {
    return (
      <EmptyState
        icon={Mic}
        title="No recordings yet"
        body="Answer today's prompt to make your first one."
        action={
          <Link
            href="/"
            className="inline-flex h-xxl w-full items-center justify-center rounded-sm bg-surface-strong px-lg text-button-md text-ink"
          >
            Go to today&apos;s prompt
          </Link>
        }
      />
    );
  }

  return (
    <>
    <ul className="divide-y divide-hairline-soft">
      {pending.map((item) => (
        <PendingRow key={item.id} item={item} />
      ))}
      {recordings.map((rec) => (
        <Row key={rec.id} date={rec.localDate} prompt={rec.promptText}>
          <AudioPlayer id={rec.id} src={rec.src} durationMs={rec.durationMs} label={`your answer: ${rec.promptText}`} />
          <button
            type="button"
            onClick={() => setShareId(rec.id)}
            className="-my-sm flex min-h-touch-min items-center gap-xs self-start text-caption-sm text-muted"
          >
            {rec.hidden ? "Hidden after reports" : visibilityLabel(rec.isPublic, rec.groupNames)}
            <ChevronRight aria-hidden size={16} strokeWidth={1.75} />
            <span className="sr-only">, change who can hear this</span>
          </button>
        </Row>
      ))}
    </ul>
      <BottomSheet open={sharing !== null} onClose={() => setShareId(null)} title="Who can hear this">
        {sharing && (
          <ShareSettings
            key={sharing.id}
            recordingId={sharing.id}
            initial={{ isPublic: sharing.isPublic, groupIds: sharing.groupIds }}
            hidden={sharing.hidden}
            onSaved={(value, groupNames) =>
              setRecordings((list) =>
                list.map((r) => (r.id === sharing.id ? { ...r, isPublic: value.isPublic, groupIds: value.groupIds, groupNames } : r)),
              )
            }
          />
        )}
      </BottomSheet>
    </>
  );
}
