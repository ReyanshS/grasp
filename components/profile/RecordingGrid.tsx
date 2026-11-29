"use client";

import Link from "next/link";
import { useState } from "react";
import { Mic, Play } from "lucide-react";
import type { SavedRecording } from "@/lib/recordings";
import { formatDuration, formatLocalDate } from "@/lib/format";
import { stopPlayback } from "@/lib/audio-manager";
import { AudioPlayer } from "@/components/audio/AudioPlayer";
import { Waveform } from "@/components/audio/Waveform";
import { EmptyState } from "@/components/EmptyState";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { ShareSettings } from "@/components/record/ShareSettings";

/** 3-column grid of past recordings. Tap a tile for a sheet with the prompt and player. */
export function RecordingGrid({ recordings }: { recordings: readonly SavedRecording[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = recordings.find((r) => r.id === openId) ?? null;

  if (recordings.length === 0) {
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
        {recordings.map((rec) => (
          <li key={rec.id}>
            <button
              type="button"
              onClick={() => setOpenId(rec.id)}
              aria-label={`Recording from ${formatLocalDate(rec.localDate)}, ${formatDuration(rec.durationMs)}`}
              className="relative flex aspect-square w-full items-center justify-center rounded-sm bg-surface-soft active:bg-surface-strong"
            >
              <span className="absolute top-sm left-sm text-caption-sm text-ink">{formatLocalDate(rec.localDate)}</span>
              {rec.peaks ? (
                <Waveform peaks={rec.peaks} bars={16} className="h-[40px] text-muted" />
              ) : (
                <Play aria-hidden size={22} strokeWidth={1.75} className="text-muted" />
              )}
              <span className="absolute bottom-sm left-sm text-caption-sm text-muted tabular-nums">
                {formatDuration(rec.durationMs)}
              </span>
              {rec.peaks && (
                <Play
                  aria-hidden
                  size={14}
                  strokeWidth={1.75}
                  className="absolute right-sm bottom-sm fill-current text-muted"
                />
              )}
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
        title={open ? formatLocalDate(open.localDate, { weekday: "long", month: "short", day: "numeric" }) : ""}
      >
        {open && (
          <>
            <p className="text-micro-label uppercase text-muted">Prompt</p>
            <p className="mt-xs text-display-sm text-ink">{open.promptText}</p>
            <div className="mt-lg">
              <AudioPlayer id={open.id} src={open.src} durationMs={open.durationMs} label="this recording" />
            </div>
            <div className="mt-lg">
              <ShareSettings
                key={open.id}
                recordingId={open.id}
                initial={{ isPublic: open.isPublic, groupIds: open.groupIds }}
                hidden={open.hidden}
              />
            </div>
          </>
        )}
      </BottomSheet>
    </>
  );
}
