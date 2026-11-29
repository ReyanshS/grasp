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
import { ProfileStats } from "@/components/profile/ProfileStats";

export const metadata: Metadata = { title: "Profile · Grasp" };

export default async function ProfilePage() {
  const profile = await requireProfile();
  const supabase = await createClient();

  // RLS limits both queries to the student's own rows.
  const [recordings, friends] = await Promise.all([
    loadMyRecordings(supabase, 30),
    supabase.from("friendships").select("id", { count: "exact", head: true }).eq("status", "accepted"),
  ]);

  const loadFailed = recordings.error;
  const friendCount = friends.count ?? 0;

  return (
    <>
      <TopBar title={profile.display_name} titleOnScroll right={<ProfileSettings />} />

      <section className="flex items-center gap-base px-base pt-sm">
        <Avatar name={profile.display_name} size="xl" />
        <div className="min-w-0">
          <h1 className="truncate text-display-lg text-ink">{profile.display_name}</h1>
          <div className="mt-xxs flex items-center gap-sm">
            <p className="truncate text-body-sm text-muted">@{profile.username}</p>
            <LevelBadge level={profile.level} />
          </div>
          {!friends.error && (
            <Link
              href="/friends"
              className="-ml-xs mt-xxs inline-flex min-h-touch-min items-center px-xs text-body-sm text-ink"
            >
              <span className="tabular-nums">{friendCount}</span>&nbsp;
              <span className="text-muted">{friendCount === 1 ? "friend" : "friends"}</span>
            </Link>
          )}
        </div>
      </section>

      <ProfileStats recordings={recordings.total} savedIds={recordings.recordings.map((r) => r.id)} />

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
