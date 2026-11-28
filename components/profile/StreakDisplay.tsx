import { Flame } from "lucide-react";

type StreakDisplayProps = {
  days: number;
  /** True when the student already spoke today. Only then does the streak use Ember. */
  activeToday: boolean;
};

/** The large streak (64px). Ember passes contrast at this size in both themes. */
export function StreakDisplay({ days, activeToday }: StreakDisplayProps) {
  return (
    <div className="flex items-center gap-base rounded-md bg-surface-soft p-base" aria-label={`${days} day streak`}>
      <Flame
        aria-hidden
        size={24}
        strokeWidth={1.75}
        className={`shrink-0 ${activeToday ? "text-accent" : "text-muted"}`}
      />
      <div className="min-w-0">
        <p className={`text-streak-display tabular-nums max-[359px]:text-[52px] ${activeToday ? "text-accent" : "text-ink"}`}>
          {days}
        </p>
        <p className="text-caption text-ink">day streak</p>
        {!activeToday && <p className="mt-xxs text-caption-sm text-muted">Speak today to keep it</p>}
      </div>
    </div>
  );
}
