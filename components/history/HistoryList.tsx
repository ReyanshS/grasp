"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertCircle, ChevronRight, Clock, Mic } from "lucide-react";
import { retryUploads } from "@/hooks/useUploadQueue";
import { usePendingRecordings } from "@/hooks/usePendingRecordings";
import { useLocalBlobUrl } from "@/hooks/useLocalBlobUrl";
import type { SavedRecording } from "@/lib/recordings";
import type { QueuedRecordingSummary } from "@/lib/upload-queue";
import { visibilityLabel } from "@/lib/feed";
import { formatLocalDate } from "@/lib/format";
import { AudioPlayer } from "@/components/audio/AudioPlayer";
import { EmptyState } from "@/components/EmptyState";
import { ShareSettings } from "@/components/record/ShareSettings";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Skeleton } from "@/components/ui/Skeleton";

function Row({ date, prompt, children }: { date: string; prompt: string; children: React.ReactNode }) {
  return (
    <li className="flex min-h-[64px] flex-col gap-sm px-base py-md">
      <div>
        <p className="line-clamp-2 text-title-md text-ink">{prompt}</p>
        <p className="mt-xxs text-caption-sm text-muted">{formatLocalDate(date, { weekday: "short", month: "short", day: "numeric" })}</p>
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
          <AlertCircle aria-hidden size={22} strokeWidth={1.75} className="text-error" />
          {retrying ? "Retrying…" : "Didn't upload. Tap to retry"}
        </button>
      ) : (
        <p className="flex items-center gap-xs text-caption-sm text-muted">
          <Clock aria-hidden size={22} strokeWidth={1.75} />
          Waiting to upload
        </p>
      )}
    </Row>
  );
}

function HistorySkeleton() {
  return (
    <ul aria-busy="true" aria-label="Loading your recordings" className="divide-y divide-hairline-soft">
      {[0, 1, 2].map((i) => (
        <li key={i} className="flex flex-col gap-sm px-base py-md">
          <Skeleton className="h-base w-3/4" />
          <Skeleton className="h-md w-[80px]" />
          <Skeleton className="h-[36px] w-full rounded-full" />
        </li>
      ))}
    </ul>
  );
}

/** Saved recordings plus anything still waiting on this phone (shown first). */
export function HistoryList({ recordings: initial }: { recordings: readonly SavedRecording[] }) {
  const [recordings, setRecordings] = useState(initial);
  // A refresh (after an upload) brings a new server list: start from it again.
  const [prevInitial, setPrevInitial] = useState(initial);
  if (initial !== prevInitial) {
    setPrevInitial(initial);
    setRecordings(initial);
  }
  const [shareId, setShareId] = useState<string | null>(null);
  const sharing = recordings.find((r) => r.id === shareId) ?? null;
  const pending = usePendingRecordings(new Set(recordings.map((r) => r.id)));

  if (pending === null && recordings.length === 0) return <HistorySkeleton />;

  if (pending?.length === 0 && recordings.length === 0) {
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
      {pending?.map((item) => (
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
            <ChevronRight aria-hidden size={22} strokeWidth={1.75} />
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
