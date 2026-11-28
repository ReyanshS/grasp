import type { Metadata } from "next";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { TopBar } from "@/components/TopBar";
import { Avatar } from "@/components/ui/Avatar";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { LevelBadge } from "@/components/ui/LevelBadge";
import { RetryButton } from "@/components/ui/RetryButton";
import { ProfileSettings } from "@/components/profile/ProfileSettings";
import { RecordingGrid } from "@/components/profile/RecordingGrid";
import { StatGroup } from "@/components/profile/StatGroup";
import { StreakDisplay } from "@/components/profile/StreakDisplay";

export const metadata: Metadata = { title: "Profile · Grasp" };

export default async function ProfilePage() {
  const profile = await requireProfile();
  const supabase = await createClient();

  // RLS limits both queries to the student's own rows.
  const [recordings, friends] = await Promise.all([
    supabase
      .from("recordings")
      .select("id, local_date, duration_ms", { count: "exact" })
      .order("created_at", { ascending: false })
      .limit(60),
    supabase.from("friendships").select("id", { count: "exact", head: true }).eq("status", "accepted"),
  ]);

  const loadFailed = Boolean(recordings.error || friends.error);
  // Streak calculation arrives with the streaks feature.
  const streak = { days: 0, activeToday: false };

  return (
    <>
      <TopBar title={profile.display_name} titleOnScroll right={<ProfileSettings />} />

      <section className="flex flex-col items-center px-base pt-sm text-center">
        <Avatar name={profile.display_name} size="xl" />
        <h1 className="mt-md text-display-lg text-ink">{profile.display_name}</h1>
        <div className="mt-xs flex items-center gap-sm">
          <p className="text-body-sm text-muted">@{profile.username}</p>
          <LevelBadge level={profile.level} />
        </div>
      </section>

      <div className="mt-lg px-base">
        <StatGroup
          stats={[
            { label: "Streak", value: streak.days },
            { label: "Recordings", value: recordings.count ?? 0 },
            { label: "Friends", value: friends.count ?? 0 },
          ]}
        />
      </div>

      <div className="mt-lg px-base">
        <StreakDisplay days={streak.days} activeToday={streak.activeToday} />
      </div>

      <section className="mt-lg px-base" aria-labelledby="recordings-heading">
        <h2 id="recordings-heading" className="mb-md text-micro-label uppercase text-muted">
          Your recordings
        </h2>
        {loadFailed ? (
          <ErrorBanner action={<RetryButton />}>We couldn&apos;t load your recordings.</ErrorBanner>
        ) : (
          <RecordingGrid recordings={recordings.data ?? []} />
        )}
      </section>
    </>
  );
}
