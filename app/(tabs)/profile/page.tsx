import type { Metadata } from "next";
import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import { loadMyRecordings } from "@/lib/recordings";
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
    loadMyRecordings(supabase, 30),
    supabase.from("friendships").select("id", { count: "exact", head: true }).eq("status", "accepted"),
  ]);

  const loadFailed = recordings.error || Boolean(friends.error);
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
            { label: "Recordings", value: recordings.total },
            { label: "Friends", value: friends.count ?? 0 },
          ]}
        />
      </div>

      <div className="mt-lg px-base">
        <StreakDisplay days={streak.days} activeToday={streak.activeToday} />
      </div>

      <section className="mt-lg px-base" aria-labelledby="recordings-heading">
        <div className="mb-sm flex items-center justify-between">
          <h2 id="recordings-heading" className="text-micro-label uppercase text-muted">
            Your recordings
          </h2>
          {recordings.total > 0 && (
            <Link href="/history" className="-mr-sm flex min-h-touch-min items-center px-sm text-button-sm text-ink">
              See all
            </Link>
          )}
        </div>
        {loadFailed ? (
          <ErrorBanner action={<RetryButton />}>We couldn&apos;t load your recordings.</ErrorBanner>
        ) : (
          <RecordingGrid recordings={recordings.recordings} />
        )}
      </section>
    </>
  );
}
