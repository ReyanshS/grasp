"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Mic, Play, Trash2 } from "lucide-react";
import type { SavedRecording } from "@/lib/recordings";
import type { QueuedRecordingSummary } from "@/lib/upload-queue";
import { useLocalBlobUrl } from "@/hooks/useLocalBlobUrl";
import { usePendingRecordings } from "@/hooks/usePendingRecordings";
import { useBackfillPeaks } from "@/hooks/useBackfillPeaks";
import { PLACEHOLDER_PEAKS } from "@/lib/peaks";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { showToast } from "@/components/ui/Toast";
import { DeleteRecordingConfirm } from "@/components/record/DeleteRecordingConfirm";
import { formatDuration, formatLocalDate } from "@/lib/format";
import { stopPlayback } from "@/lib/audio-manager";
import { AudioPlayer } from "@/components/audio/AudioPlayer";
import { Waveform } from "@/components/audio/Waveform";
import { EmptyState } from "@/components/EmptyState";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { ShareSettings } from "@/components/record/ShareSettings";

/** A tile: saved on the server, or still waiting on this phone (`pending`). */
type Tile = SavedRecording & { pending: boolean };

function fromQueue(item: QueuedRecordingSummary): Tile {
  return {
    id: item.id,
    localDate: item.localDate,
    durationMs: item.durationMs,
    promptText: item.promptText,
    peaks: item.peaks?.length ? item.peaks : null,
    src: null,
    isPublic: item.isPublic === true,
    groupIds: item.groupIds ?? [],
    groupNames: [],
    hidden: false,
    storagePath: `${item.userId}/${item.id}`,
    pending: true,
  };
}

function tilePeaks(tile: Tile, backfilled: ReadonlyMap<string, number[] | "failed">): readonly number[] {
  if (tile.peaks) return tile.peaks;
  const measured = backfilled.get(tile.id);
  return Array.isArray(measured) ? measured : PLACEHOLDER_PEAKS;
}

/** 3-column grid of past recordings. Tap a tile for a sheet with the prompt and player. */
export function RecordingGrid({ recordings }: { recordings: readonly SavedRecording[] }) {
  const router = useRouter();
  const [openId, setOpenId] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  // Deleted here: hidden right away, before the refreshed server list arrives.
  const [deletedIds, setDeletedIds] = useState<ReadonlySet<string>>(() => new Set());
  const pending = usePendingRecordings(new Set(recordings.map((r) => r.id)));
  const tiles: Tile[] = [...(pending ?? []).map(fromQueue), ...recordings.map((r) => ({ ...r, pending: false }))].filter(
    (t) => !deletedIds.has(t.id),
  );
  const open = tiles.find((r) => r.id === openId) ?? null;
  const localSrc = useLocalBlobUrl(open?.pending ? open.id : null);
  // Clips saved before waveforms existed: measure them here and save the result.
  const backfilled = useBackfillPeaks(tiles.filter((t) => !t.peaks && !t.pending).map((t) => ({ id: t.id, src: t.src })));

  if (tiles.length === 0 && pending === null) {
    return (
      <ul aria-busy="true" aria-label="Loading your recordings" className="grid grid-cols-3 gap-xs">
        {[0, 1, 2].map((i) => (
          <li key={i}>
            <Skeleton className="aspect-square" />
          </li>
        ))}
      </ul>
    );
  }

  if (tiles.length === 0) {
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
      <ul className="grid grid-cols-3 gap-xs">
        {tiles.map((rec) => (
          <li key={rec.id}>
            <button
              type="button"
              onClick={() => {
                setConfirmingDelete(false);
                setOpenId(rec.id);
              }}
              aria-label={`Recording from ${formatLocalDate(rec.localDate)}, ${formatDuration(rec.durationMs)}`}
              className="relative flex aspect-square w-full items-center justify-center rounded-sm bg-surface-soft active:bg-surface-strong"
            >
              <span className="absolute top-sm left-sm text-caption-sm text-ink">{formatLocalDate(rec.localDate)}</span>
              {/* Real bars, or a neutral placeholder while measuring / if the file can't be decoded. */}
              <Waveform peaks={tilePeaks(rec, backfilled)} bars={16} className="h-[40px] text-muted" />
              <span className="absolute bottom-sm left-sm text-caption-sm text-muted tabular-nums">
                {formatDuration(rec.durationMs)}
              </span>
              <Play
                aria-hidden
                size={14}
                strokeWidth={1.75}
                className="absolute right-sm bottom-sm fill-current text-muted"
              />
            </button>
          </li>
        ))}
      </ul>

      <BottomSheet
        open={open !== null}
        onClose={() => {
          stopPlayback();
          setOpenId(null);
        }}
        title={
          !open
            ? ""
            : confirmingDelete
              ? "Delete this recording?"
              : formatLocalDate(open.localDate, { weekday: "long", month: "short", day: "numeric" })
        }
      >
        {open && confirmingDelete && (
          <DeleteRecordingConfirm
            key={open.id}
            recording={
              open.pending
                ? { kind: "queued", id: open.id }
                : { kind: "saved", id: open.id, storagePath: open.storagePath, shared: open.isPublic || open.groupIds.length > 0 }
            }
            onCancel={() => setConfirmingDelete(false)}
            onDeleted={(id) => {
              setDeletedIds((current) => new Set(current).add(id));
              setOpenId(null);
              setConfirmingDelete(false);
              showToast("Recording deleted.");
              router.refresh();
            }}
          />
        )}
        {open && !confirmingDelete && (
          <>
            <p className="text-micro-label uppercase text-muted">Prompt</p>
            <p className="mt-xs text-display-sm text-ink">{open.promptText}</p>
            <div className="mt-lg">
              <AudioPlayer
                id={open.id}
                src={open.pending ? localSrc : open.src}
                durationMs={open.durationMs}
                label="this recording"
              />
            </div>
            <div className="mt-lg">
              {open.pending ? (
                <p className="text-body-sm text-muted">Waiting to upload. You can change who hears it once it&apos;s uploaded.</p>
              ) : (
                <ShareSettings
                  key={open.id}
                  recordingId={open.id}
                  initial={{ isPublic: open.isPublic, groupIds: open.groupIds }}
                  hidden={open.hidden}
                />
              )}
            </div>
            <div className="mt-md -ml-sm">
              <Button variant="destructive" onClick={() => setConfirmingDelete(true)}>
                <Trash2 aria-hidden size={22} strokeWidth={1.75} />
                Delete recording
              </Button>
            </div>
          </>
        )}
      </BottomSheet>
    </>
  );
}
