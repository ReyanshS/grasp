"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle, ChevronRight, Clock, Ellipsis, Globe, Mic, Trash2 } from "lucide-react";
import { retryUploads } from "@/hooks/useUploadQueue";
import { usePendingRecordings } from "@/hooks/usePendingRecordings";
import { useLocalBlobUrl } from "@/hooks/useLocalBlobUrl";
import type { SavedRecording } from "@/lib/recordings";
import type { QueuedRecordingSummary } from "@/lib/upload-queue";
import { visibilityLabel } from "@/lib/feed";
import { formatLocalDate } from "@/lib/format";
import { AudioPlayer } from "@/components/audio/AudioPlayer";
import { EmptyState } from "@/components/EmptyState";
import { stopPlayback } from "@/lib/audio-manager";
import { DeleteRecordingConfirm, type DeletableRecording } from "@/components/record/DeleteRecordingConfirm";
import { ShareSettings } from "@/components/record/ShareSettings";
import { showToast } from "@/components/ui/Toast";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Skeleton } from "@/components/ui/Skeleton";

// Sheet option rows, as in Settings. Focus ring drawn inside so the sheet can't clip it.
const OPTION_ROW =
  "flex min-h-touch-min w-full items-center gap-md rounded-sm py-md text-left text-title-sm active:opacity-70 focus-visible:-outline-offset-2";

type RowProps = { date: string; prompt: string; onOptions: () => void; children: React.ReactNode };

function Row({ date, prompt, onOptions, children }: RowProps) {
  const day = formatLocalDate(date, { weekday: "short", month: "short", day: "numeric" });
  return (
    <li className="flex min-h-[64px] flex-col gap-sm px-base py-md">
      <div className="flex items-start gap-sm">
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-title-md text-ink">{prompt}</p>
          <p className="mt-xxs text-caption-sm text-muted">{day}</p>
        </div>
        {/* Unfilled icon button: -mr-sm lines the glyph up with the 16px gutter. */}
        <button
          type="button"
          onClick={onOptions}
          aria-label={`Options for your answer from ${day}`}
          aria-haspopup="dialog"
          className="-mt-sm -mr-sm flex size-touch-min shrink-0 items-center justify-center rounded-full text-ink active:bg-surface-soft"
        >
          <Ellipsis aria-hidden size={24} strokeWidth={1.75} />
        </button>
      </div>
      {children}
    </li>
  );
}

function PendingRow({ item, onOptions }: { item: QueuedRecordingSummary; onOptions: () => void }) {
  const src = useLocalBlobUrl(item.id);
  const [retrying, setRetrying] = useState(false);
  const failed = item.attempts > 0;
  return (
    <Row date={item.localDate} prompt={item.promptText} onOptions={onOptions}>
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
  const router = useRouter();
  // The recording whose sheet is open, and which step: options, sharing, or confirm delete.
  const [sheet, setSheet] = useState<{ id: string; step: "options" | "share" | "delete" } | null>(null);
  const pending = usePendingRecordings(new Set(recordings.map((r) => r.id)));
  const saved = sheet ? (recordings.find((r) => r.id === sheet.id) ?? null) : null;
  const queued = sheet && !saved ? (pending?.find((item) => item.id === sheet.id) ?? null) : null;
  const deletable: DeletableRecording | null = saved
    ? { kind: "saved", id: saved.id, storagePath: saved.storagePath, shared: saved.isPublic || saved.groupIds.length > 0 }
    : queued
      ? { kind: "queued", id: queued.id }
      : null;
  const closeSheet = () => {
    stopPlayback();
    setSheet(null);
  };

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
        <PendingRow key={item.id} item={item} onOptions={() => setSheet({ id: item.id, step: "delete" })} />
      ))}
      {recordings.map((rec) => (
        <Row
          key={rec.id}
          date={rec.localDate}
          prompt={rec.promptText}
          onOptions={() => setSheet({ id: rec.id, step: "options" })}
        >
          <AudioPlayer id={rec.id} src={rec.src} durationMs={rec.durationMs} label={`your answer: ${rec.promptText}`} />
          <button
            type="button"
            onClick={() => setSheet({ id: rec.id, step: "share" })}
            className="-my-sm flex min-h-touch-min items-center gap-xs self-start text-caption-sm text-muted"
          >
            {rec.hidden ? "Hidden after reports" : visibilityLabel(rec.isPublic, rec.groupNames)}
            <ChevronRight aria-hidden size={22} strokeWidth={1.75} />
            <span className="sr-only">, change who can hear this</span>
          </button>
        </Row>
      ))}
    </ul>
      <BottomSheet
        open={deletable !== null}
        onClose={closeSheet}
        title={
          sheet?.step === "delete" ? "Delete this recording?" : sheet?.step === "share" ? "Who can hear this" : "Your answer"
        }
      >
        {sheet?.step === "options" && saved && (
          <ul className="divide-y divide-hairline-soft">
            <li>
              <button type="button" className={`${OPTION_ROW} text-ink`} onClick={() => setSheet({ id: saved.id, step: "share" })}>
                <Globe aria-hidden size={22} strokeWidth={1.75} />
                <span className="min-w-0 flex-1">
                  Who can hear this
                  <span className="block truncate text-caption-sm text-muted">
                    {saved.hidden ? "Hidden after reports" : visibilityLabel(saved.isPublic, saved.groupNames)}
                  </span>
                </span>
                <ChevronRight aria-hidden size={22} strokeWidth={1.75} className="text-muted" />
              </button>
            </li>
            <li>
              <button type="button" className={`${OPTION_ROW} text-error`} onClick={() => setSheet({ id: saved.id, step: "delete" })}>
                <Trash2 aria-hidden size={22} strokeWidth={1.75} />
                Delete recording
              </button>
            </li>
          </ul>
        )}
        {sheet?.step === "share" && saved && (
          <ShareSettings
            key={saved.id}
            recordingId={saved.id}
            initial={{ isPublic: saved.isPublic, groupIds: saved.groupIds }}
            hidden={saved.hidden}
            onSaved={(value, groupNames) =>
              setRecordings((list) =>
                list.map((r) => (r.id === saved.id ? { ...r, isPublic: value.isPublic, groupIds: value.groupIds, groupNames } : r)),
              )
            }
          />
        )}
        {sheet?.step === "delete" && deletable && (
          <DeleteRecordingConfirm
            key={deletable.id}
            recording={deletable}
            onCancel={() => (saved ? setSheet({ id: saved.id, step: "options" }) : closeSheet())}
            onDeleted={(id) => {
              setRecordings((list) => list.filter((r) => r.id !== id));
              setSheet(null);
              showToast("Recording deleted.");
              router.refresh();
            }}
          />
        )}
      </BottomSheet>
    </>
  );
}
