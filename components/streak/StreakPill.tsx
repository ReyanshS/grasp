"use client";

import { Flame } from "lucide-react";
import { useProfileStats } from "@/hooks/useProfileStats";
import { Skeleton } from "@/components/ui/Skeleton";

/**
 * Compact streak for the Home title row. Ember only when the student already spoke today:
 * flame in Ember; number in Ember on light, ink on dark (too small for Ember text there).
 */
export function StreakPill() {
  const streak = useProfileStats();

  if (!streak) return <Skeleton className="h-[30px] w-[56px] shrink-0 rounded-full" />;

  const { days, activeToday } = streak;
  const hint = activeToday ? null : days > 0 ? "Speak today to keep it" : "Speak today to start one";
  const label = `${days} day streak${activeToday ? ", you spoke today" : `. ${hint}`}`;

  return (
    <div className="flex shrink-0 flex-col items-end gap-xxs" aria-label={label} role="img">
      <span className="flex items-center gap-xs rounded-full bg-surface-soft px-md py-[6px] text-caption tabular-nums">
        <Flame aria-hidden size={22} strokeWidth={1.75} className={activeToday ? "text-accent" : "text-muted"} />
        <span className={activeToday ? "text-accent dark:text-ink" : "text-ink"}>{days}</span>
      </span>
      {hint && <span className="max-w-[120px] text-right text-caption-sm text-muted">{hint}</span>}
    </div>
  );
}
