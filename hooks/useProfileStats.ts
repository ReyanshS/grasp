"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";
import { localDateString } from "@/lib/format";
import { isUploadable } from "@/lib/upload-queue";
import { useQueuedItems } from "@/hooks/useUploadQueue";

export type ProfileStats = {
  /** Current streak in days. */
  days: number;
  /** Spoke today (recording or roleplay turn). Only then does the streak use Ember. */
  activeToday: boolean;
  /** Longest run of consecutive speaking days ever. */
  bestStreak: number;
  /** Total time spoken: own recordings + own roleplay turns. */
  totalMs: number;
  /** Local dates ("YYYY-MM-DD") spoken among the last 7 days, today included. */
  week: string[];
};

const CACHE_KEY = "grasp:stats";
const noSubscribe = () => () => {};

function readCache(localDate: string): ProfileStats | null {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null") as { localDate: string; stats: ProfileStats } | null;
    return cached?.localDate === localDate ? cached.stats : null;
  } catch {
    return null;
  }
}

function writeCache(localDate: string, stats: ProfileStats) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ localDate, stats }));
  } catch {
    // Not critical.
  }
}

/** The phone's local date ("" during server render). */
export function useLocalDate(): string {
  return useSyncExternalStore(noSubscribe, () => localDateString(), () => "");
}

/**
 * The student's streak and stats by their own calendar. Uses the server's numbers plus recordings
 * saved on this phone that are still waiting to upload (they already count: they're safe here).
 * null while loading (or if loading failed with nothing cached).
 */
export function useProfileStats(): ProfileStats | null {
  const localDate = useLocalDate();
  const [server, setServer] = useState<{ localDate: string; stats: ProfileStats } | null>(null);
  const queued = useQueuedItems();

  const load = useCallback(async () => {
    if (!localDate) return;
    const { data, error } = await createClient().rpc("my_stats", { p_local_date: localDate });
    const row = data?.[0];
    if (error || !row) {
      const cached = readCache(localDate);
      if (cached) setServer({ localDate, stats: cached });
      return;
    }
    const stats: ProfileStats = {
      days: row.days,
      activeToday: row.active_today,
      bestStreak: row.best_streak,
      totalMs: Number(row.total_ms),
      week: row.week,
    };
    writeCache(localDate, stats);
    setServer({ localDate, stats });
  }, [localDate]);

  // Fetch on mount, after uploads finish (queue shrinks), and when the app comes back to the front.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    const onVisible = () => document.visibilityState === "visible" && void load();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [load, queued?.length]);

  const base = server?.localDate === localDate ? server.stats : null;
  const pending = (queued ?? []).filter(isUploadable);
  const queuedToday = pending.some((item) => item.localDate === localDate);

  if (!base) {
    if (!queuedToday) return null;
    return { days: 1, activeToday: true, bestStreak: 1, totalMs: sumMs(pending), week: [localDate] };
  }
  if (pending.length === 0) return base;

  // Not on the server yet, but saved on this phone: fold it in.
  const days = !base.activeToday && queuedToday ? base.days + 1 : base.days;
  const weekStart = shiftDate(localDate, -6);
  const week = [...new Set([...base.week, ...pending.map((i) => i.localDate).filter((d) => d >= weekStart && d <= localDate)])].sort();
  return {
    days,
    activeToday: base.activeToday || queuedToday,
    bestStreak: Math.max(base.bestStreak, days),
    totalMs: base.totalMs + sumMs(pending),
    week,
  };
}

function sumMs(items: readonly { durationMs: number }[]): number {
  return items.reduce((total, item) => total + item.durationMs, 0);
}

/** "2026-11-28", -6 -> "2026-11-22" (calendar math in UTC so no time zone shifts). */
export function shiftDate(localDate: string, days: number): string {
  const [y, m, d] = localDate.split("-").map(Number);
  const date = new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, (d ?? 1) + days));
  return date.toISOString().slice(0, 10);
}
