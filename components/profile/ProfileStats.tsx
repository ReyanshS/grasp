"use client";

import { usePendingRecordings } from "@/hooks/usePendingRecordings";
import { useLocalDate, useProfileStats } from "@/hooks/useProfileStats";
import { formatSpokenTime } from "@/lib/format";
import { StatGroup } from "@/components/profile/StatGroup";
import { StreakCard, StreakCardSkeleton } from "@/components/profile/StreakCard";

/** Streak card + stats row. Computed for the phone's own date, so it loads in the browser. */
export function ProfileStats({ recordings, savedIds }: { recordings: number; savedIds: readonly string[] }) {
  const stats = useProfileStats();
  // Recordings still on this phone count too (null while the queue loads).
  const pending = usePendingRecordings(new Set(savedIds));
  const today = useLocalDate();

  return (
    <>
      <div className="mt-lg px-base">
        {stats && today ? (
          <StreakCard days={stats.days} activeToday={stats.activeToday} week={stats.week} today={today} />
        ) : (
          <StreakCardSkeleton />
        )}
      </div>
      <div className="mt-lg px-base">
        <StatGroup
          stats={[
            { label: "Best streak", value: stats?.bestStreak ?? null },
            { label: "Time spoken", value: stats ? formatSpokenTime(stats.totalMs) : null },
            { label: "Recordings", value: pending === null ? null : recordings + pending.length },
          ]}
        />
      </div>
    </>
  );
}
