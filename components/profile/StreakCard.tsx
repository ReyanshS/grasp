import { Check, Flame } from "lucide-react";
import { formatLocalDate } from "@/lib/format";
import { shiftDate } from "@/hooks/useProfileStats";
import { Skeleton } from "@/components/ui/Skeleton";

type StreakCardProps = {
  days: number;
  /** Spoke today. Only then is the streak number Ember. */
  activeToday: boolean;
  /** Local dates spoken in the last 7 days. */
  week: readonly string[];
  /** The phone's local date (today). */
  today: string;
};

/**
 * The large streak (64px, Ember passes contrast at this size in both themes) plus this week's days.
 * Spoken days are filled ink (selection uses ink, so Ember stays on the number).
 */
export function StreakCard({ days, activeToday, week, today }: StreakCardProps) {
  const status = activeToday ? "You spoke today" : days > 0 ? "Speak today to keep it" : "Speak today to start one";

  return (
    <section aria-label="Streak" className="rounded-md bg-surface-soft p-[20px]">
      <div className="flex items-start justify-between gap-base">
        <div className="flex items-center gap-sm">
          <Flame
            aria-hidden
            size={28}
            strokeWidth={1.75}
            className={`shrink-0 ${activeToday ? "text-accent" : "text-muted"}`}
          />
          <p className="flex flex-col">
            <span
              className={`text-streak-display tabular-nums max-[359px]:text-[52px] ${activeToday ? "text-accent" : "text-ink"}`}
            >
              {days}
            </span>
            <span className="text-caption text-ink">day streak</span>
          </p>
        </div>
        <p className="mt-xs flex max-w-[132px] items-center gap-xs text-right text-caption-sm text-muted">
          {activeToday && <Check aria-hidden size={16} strokeWidth={1.75} className="shrink-0 text-ink" />}
          <span className={activeToday ? "text-ink" : undefined}>{status}</span>
        </p>
      </div>

      <WeekDots week={week} today={today} className="mt-lg" />
    </section>
  );
}

/** This week's days: spoken days filled ink with a check, today dashed if not yet. */
export function WeekDots({ week, today, className = "" }: { week: readonly string[]; today: string; className?: string }) {
  const spoken = new Set(week);
  const dates = Array.from({ length: 7 }, (_, i) => shiftDate(today, i - 6));
  return (
    <ol className={`grid grid-cols-7 gap-xs ${className}`} aria-label="Last 7 days">
      {dates.map((date) => {
        const didSpeak = spoken.has(date);
        const isToday = date === today;
        const weekday = formatLocalDate(date, { weekday: "long" });
        const ring = didSpeak
          ? "bg-ink text-on-ink"
          : isToday
            ? "border border-dashed border-border-strong"
            : "border border-hairline";
        return (
          <li key={date} className="flex flex-col items-center gap-xs">
            <span className="sr-only">{`${isToday ? "Today" : weekday}, ${didSpeak ? "spoke" : "no practice"}`}</span>
            <span aria-hidden className={`flex size-avatar-sm items-center justify-center rounded-full ${ring}`}>
              {didSpeak && <Check size={16} strokeWidth={2.25} />}
            </span>
            <span aria-hidden className={`text-caption-sm ${isToday ? "font-semibold text-ink" : "text-muted"}`}>
              {formatLocalDate(date, { weekday: "narrow" })}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function StreakCardSkeleton() {
  return (
    <div className="rounded-md bg-surface-soft p-[20px]" aria-hidden>
      <div className="flex items-center gap-sm">
        <Skeleton className="size-[28px] rounded-full" />
        <div>
          <Skeleton className="h-[56px] w-[64px]" />
          <Skeleton className="mt-xs h-[14px] w-[72px]" />
        </div>
      </div>
      <div className="mt-lg grid grid-cols-7 gap-xs">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="flex flex-col items-center gap-xs">
            <Skeleton className="size-avatar-sm rounded-full" />
            <Skeleton className="h-[12px] w-[10px]" />
          </div>
        ))}
      </div>
    </div>
  );
}
