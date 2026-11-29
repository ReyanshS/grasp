"use client";

import { useSyncExternalStore } from "react";
import { AlertCircle, Pause, Play } from "lucide-react";
import { getPlayback, getServerPlayback, subscribePlayback, togglePlayback } from "@/lib/audio-manager";
import { formatDuration } from "@/lib/format";

type AudioPlayerProps = {
  /** Stable id for this clip (recording id). */
  id: string;
  /** Ready-to-play URL (signed URL or local object URL). null while it's being prepared. */
  src: string | null;
  /** Stored duration. Used instead of the media's own, which webm reports as Infinity. */
  durationMs: number;
  /** "ink" for use on an ink-filled surface (your own roleplay bubbles). */
  tone?: "default" | "ink";
  /** Accessible name, e.g. "Your answer from Nov 27". */
  label: string;
};

/** 36px play/pause, progress track, duration (DESIGN.md: audio-player-inline). */
export function AudioPlayer({ id, src, durationMs, tone = "default", label }: AudioPlayerProps) {
  const playback = useSyncExternalStore(subscribePlayback, getPlayback, getServerPlayback);
  const mine = playback.ownerId === id;
  const playing = mine && playback.playing;
  const failed = playback.failedId === id;
  const progress = mine && durationMs > 0 ? Math.min(1, playback.currentMs / durationMs) : 0;

  const onInk = tone === "ink";
  const buttonClass = onInk ? "bg-on-ink text-ink" : "bg-ink text-on-ink";
  const trackClass = onInk ? "bg-on-ink/30" : "bg-surface-strong";
  const fillClass = onInk ? "bg-on-ink" : "bg-ink";
  const textClass = onInk ? "text-on-ink" : "text-muted";

  return (
    <div className="flex min-w-0 flex-1 items-center gap-md">
      {/* 36px visual, 44px hit area. */}
      <button
        type="button"
        disabled={!src}
        aria-label={`${playing ? "Pause" : "Play"} ${label}`}
        onClick={() => src && togglePlayback(id, src)}
        className="-m-xs flex size-touch-min shrink-0 items-center justify-center disabled:opacity-50"
      >
        <span className={`flex size-[36px] items-center justify-center rounded-full ${buttonClass}`}>
          {playing ? (
            <Pause aria-hidden size={22} strokeWidth={1.75} fill="currentColor" />
          ) : (
            <Play aria-hidden size={22} strokeWidth={1.75} fill="currentColor" className="ml-xxs" />
          )}
        </span>
      </button>
      <div className={`h-xs min-w-0 flex-1 overflow-hidden rounded-full ${trackClass}`} aria-hidden>
        <div className={`h-full rounded-full ${fillClass}`} style={{ width: `${progress * 100}%` }} />
      </div>
      {failed ? (
        <span className={`flex shrink-0 items-center gap-xxs text-caption-sm ${textClass}`}>
          <AlertCircle aria-hidden size={22} strokeWidth={1.75} className="text-error" />
          Can&apos;t play
        </span>
      ) : (
        <span className={`shrink-0 text-caption-sm tabular-nums ${textClass}`}>
          {formatDuration(mine && playback.currentMs > 0 ? playback.currentMs : durationMs)}
        </span>
      )}
    </div>
  );
}
