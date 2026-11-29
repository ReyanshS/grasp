"use client";

import Link from "next/link";
import { Check, ChevronRight, Flame, Mic, RefreshCw } from "lucide-react";
import type { DailyPrompt } from "@/lib/daily-prompt";
import { visibilityLabel } from "@/lib/feed";
import { AudioPlayer } from "@/components/audio/AudioPlayer";
import { RecordLink } from "@/components/audio/RecordButton";
import { WeekDots } from "@/components/profile/StreakCard";
import { LevelBadge } from "@/components/ui/LevelBadge";
import { Skeleton } from "@/components/ui/Skeleton";

export type TodaysRecording = {
  id: string;
  durationMs: number;
  src: string | null;
  /** null while it's still on this phone (sharing can be changed once it's uploaded). */
  share: { isPublic: boolean; groupIds: number[]; groupNames: string[]; hidden: boolean } | null;
};

export type TodaysStreak = { days: number; week: readonly string[]; today: string };

type PromptCardProps = {
  prompt: DailyPrompt;
  onReroll: () => void;
};

/**
 * Before today's answer: one surface-soft card holding the prompt and the record button,
 * so the main action sits with the question it answers.
 */
export function PromptCard({ prompt, onReroll }: PromptCardProps) {
  return (
    <section aria-labelledby="todays-prompt" className="rounded-md bg-surface-soft p-[20px]">
      <p id="todays-prompt" className="text-micro-label uppercase text-muted">
        Today&apos;s prompt
      </p>

      <p className="mt-sm text-display-sm text-ink">{prompt.text}</p>
      {/* Footer: level, topic, then "New prompt" (or why it's gone). */}
      <div className="mt-sm flex min-h-touch-min items-center gap-sm">
        <LevelBadge level={prompt.level} />
        <span className="min-w-0 truncate text-caption-sm text-muted">{prompt.topic}</span>
        {prompt.rerolls_left > 0 ? (
          <button
            type="button"
            onClick={onReroll}
            className="-mr-sm ml-auto flex min-h-touch-min shrink-0 items-center gap-xs px-sm text-button-sm text-ink active:opacity-70"
          >
            <RefreshCw aria-hidden size={22} strokeWidth={1.75} />
            New prompt
            <span className="font-regular text-muted">{prompt.rerolls_left} left</span>
          </button>
        ) : (
          <span className="ml-auto shrink-0 text-caption-sm text-muted">No more new prompts today</span>
        )}
      </div>

      <div className="mt-xl flex flex-col items-center gap-md pb-xs">
        <RecordLink href={`/record?prompt=${prompt.id}`} label="Record your answer" onSurface />
        <p className="text-micro-label uppercase text-muted">Tap to answer · up to 1:30</p>
      </div>
    </section>
  );
}

type DoneCardProps = {
  prompt: DailyPrompt;
  done: TodaysRecording;
  streak: TodaysStreak | null;
  onShare: () => void;
};

/**
 * After today's answer: the celebration. A clear "Done for today", the streak in Ember
 * (an active streak is one of Ember's jobs), this week's days, and the answer to play back.
 */
export function DoneCard({ prompt, done, streak, onShare }: DoneCardProps) {
  const shareText = done.share
    ? done.share.hidden
      ? "Hidden after reports"
      : visibilityLabel(done.share.isPublic, done.share.groupNames)
    : "Uploading…";

  return (
    <section aria-labelledby="todays-done" className="animate-bubble-in rounded-md bg-surface-soft p-[20px]">
      <div className="flex items-start justify-between gap-base">
        <div className="min-w-0">
          <p id="todays-done" className="flex items-center gap-sm text-title-md text-ink">
            <span className="flex size-[28px] shrink-0 items-center justify-center rounded-full bg-ink text-on-ink">
              <Check aria-hidden size={22} strokeWidth={1.75} />
            </span>
            Done for today
          </p>
          <p className="mt-xs text-body-sm text-muted">Nice work. Come back tomorrow for a new prompt.</p>
        </div>
        {streak ? (
          <p className="flex shrink-0 flex-col items-end" aria-label={`${streak.days} day streak`}>
            <span className="flex items-center gap-xxs">
              <Flame aria-hidden size={24} strokeWidth={1.75} className="text-accent" />
              <span className="text-streak-display text-accent tabular-nums max-[359px]:text-[52px]">{streak.days}</span>
            </span>
            <span aria-hidden className="text-caption text-ink">
              day streak
            </span>
          </p>
        ) : (
          // Same footprint as the streak number, so nothing jumps when stats arrive.
          <div aria-hidden className="flex shrink-0 flex-col items-end gap-xs">
            <Skeleton className="h-[64px] w-[72px] max-[359px]:h-[52px]" />
            <Skeleton className="h-[14px] w-[64px]" />
          </div>
        )}
      </div>

      {streak ? (
        <WeekDots week={streak.week} today={streak.today} className="mt-lg" />
      ) : (
        <Skeleton className="mt-lg h-[53px] w-full" />
      )}

      <div className="mt-lg border-t border-hairline pt-md">
        <p className="line-clamp-1 text-caption-sm text-muted">{prompt.text}</p>
        <div className="mt-sm">
          <AudioPlayer id={done.id} src={done.src} durationMs={done.durationMs} label="today's answer" />
        </div>
        <div className="mt-sm -mb-sm flex items-center justify-between gap-sm">
          <button
            type="button"
            onClick={onShare}
            disabled={!done.share}
            className="-ml-xs flex min-h-touch-min min-w-0 items-center gap-xs px-xs text-caption-sm text-ink disabled:text-muted"
          >
            <span className="truncate">{shareText}</span>
            {done.share && <ChevronRight aria-hidden size={22} strokeWidth={1.75} className="shrink-0" />}
            <span className="sr-only">, change who can hear this</span>
          </button>
          <Link
            href={`/record?prompt=${prompt.id}`}
            className="-mr-xs flex min-h-touch-min shrink-0 items-center gap-xs px-xs text-button-sm text-ink active:opacity-70"
          >
            <Mic aria-hidden size={22} strokeWidth={1.75} />
            Record again
          </Link>
        </div>
      </div>
    </section>
  );
}

export function PromptCardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading today's prompt" className="rounded-md bg-surface-soft p-[20px]">
      <Skeleton className="h-md w-[120px]" />
      <Skeleton className="mt-md h-lg w-full" />
      <Skeleton className="mt-sm h-lg w-3/4" />
      <div className="mt-xl flex justify-center">
        <Skeleton className="size-record-button rounded-full" />
      </div>
    </div>
  );
}
