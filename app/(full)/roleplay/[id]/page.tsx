import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft, Theater } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { fetchRoleplay, isUuid } from "@/lib/roleplay";
import { createClient } from "@/lib/supabase/server";
import { EmptyState } from "@/components/EmptyState";
import { TopBar } from "@/components/TopBar";
import { TurnScreen } from "@/components/roleplay/TurnScreen";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { RetryButton } from "@/components/ui/RetryButton";

export const metadata: Metadata = { title: "Roleplay · Grasp" };

function BackToInbox() {
  return (
    <Link
      href="/roleplay"
      aria-label="Back to roleplays"
      className="flex size-touch-min items-center justify-center rounded-full text-ink active:bg-surface-soft"
    >
      <ChevronLeft aria-hidden size={24} strokeWidth={1.75} />
    </Link>
  );
}

/** Turn screen. No tab bar: the composer is docked at the bottom. */
export default async function RoleplayTurnPage({ params }: { params: Promise<{ id: string }> }) {
  const profile = await requireProfile();
  const { id } = await params;
  const detail = isUuid(id) ? await fetchRoleplay(await createClient(), id, profile.id).catch(() => undefined) : null;

  if (detail === undefined) {
    return (
      <>
        <TopBar title="Roleplay" left={<BackToInbox />} />
        <div className="px-base pt-lg">
          <ErrorBanner action={<RetryButton />}>We couldn&apos;t load this scene.</ErrorBanner>
        </div>
      </>
    );
  }
  // Not found, or not one of the two people in it (RLS returns nothing). Same message either way.
  if (detail === null) {
    return (
      <>
        <TopBar title="Roleplay" left={<BackToInbox />} />
        <EmptyState
          icon={Theater}
          title="This scene isn't available"
          body="It may have been closed. Your roleplays are in the inbox."
          action={
            <Link
              href="/roleplay"
              className="inline-flex h-xxl w-full items-center justify-center rounded-sm bg-surface-strong px-lg text-button-md text-ink"
            >
              Go to roleplays
            </Link>
          }
        />
      </>
    );
  }
  if (detail.status === "finished") redirect(`/roleplay/${detail.id}/recap`);

  return <TurnScreen initial={detail} />;
}
