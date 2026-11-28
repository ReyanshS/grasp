"use client";

import { Check, RefreshCw } from "lucide-react";
import type { DailyPrompt } from "@/lib/daily-prompt";
import { formatDuration } from "@/lib/format";
import { AudioPlayer } from "@/components/audio/AudioPlayer";
import { LevelBadge } from "@/components/ui/LevelBadge";
import { Skeleton } from "@/components/ui/Skeleton";

export type TodaysRecording = { id: string; durationMs: number; src: string | null };

type PromptCardProps = {
  prompt: DailyPrompt;
  done: TodaysRecording | null;
  onReroll: () => void;
};

/** Surface-soft card: label, prompt, footer with level, topic and "New prompt". */
export function PromptCard({ prompt, done, onReroll }: PromptCardProps) {
  return (
    <section aria-labelledby="todays-prompt" className="rounded-md bg-surface-soft p-[20px]">
      <p id="todays-prompt" className="text-micro-label uppercase text-muted">
        Today&apos;s prompt
      </p>
      <p className="mt-sm text-display-sm text-ink">{prompt.text}</p>

      <div className="mt-md flex flex-wrap items-center gap-x-sm gap-y-xs">
        <LevelBadge level={prompt.level} />
        <span className="text-caption-sm text-muted">{prompt.topic}</span>
        {!done && (
          <span className="ml-auto">
            {prompt.rerolls_left > 0 ? (
              <button
                type="button"
                onClick={onReroll}
                className="-mr-sm flex min-h-touch-min items-center gap-xs px-sm text-button-sm text-ink active:opacity-70"
              >
                <RefreshCw aria-hidden size={18} strokeWidth={1.75} />
                New prompt
                <span className="font-regular text-muted">{prompt.rerolls_left} left</span>
              </button>
            ) : (
              <span className="text-caption-sm text-muted">No more new prompts today</span>
            )}
          </span>
        )}
      </div>

      {done && (
        <div className="mt-base border-t border-hairline pt-md">
          <p className="flex items-center gap-xs text-caption text-ink">
            <Check aria-hidden size={18} strokeWidth={1.75} />
            Done for today · {formatDuration(done.durationMs)}
          </p>
          <div className="mt-sm">
            <AudioPlayer id={done.id} src={done.src} durationMs={done.durationMs} label="today's answer" />
          </div>
        </div>
      )}
    </section>
  );
}

export function PromptCardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading today's prompt" className="rounded-md bg-surface-soft p-[20px]">
      <Skeleton className="h-md w-[120px]" />
      <Skeleton className="mt-md h-lg w-full" />
      <Skeleton className="mt-sm h-lg w-3/4" />
      <Skeleton className="mt-md h-lg w-[140px]" />
    </div>
  );
}
