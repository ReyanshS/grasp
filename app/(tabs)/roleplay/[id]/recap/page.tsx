import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft, Theater } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { fetchRoleplay, isUuid } from "@/lib/roleplay";
import { createClient } from "@/lib/supabase/server";
import { EmptyState } from "@/components/EmptyState";
import { TopBar } from "@/components/TopBar";
import { RecapView } from "@/components/roleplay/RecapView";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { RetryButton } from "@/components/ui/RetryButton";

export const metadata: Metadata = { title: "Recap · Grasp" };

/** Pushed screen: a finished scene, every turn in order. Tab bar stays. */
export default async function RecapPage({ params }: { params: Promise<{ id: string }> }) {
  const profile = await requireProfile();
  const { id } = await params;
  const detail = isUuid(id) ? await fetchRoleplay(await createClient(), id, profile.id).catch(() => undefined) : null;

  if (detail && detail.status !== "finished") redirect(`/roleplay/${detail.id}`);

  return (
    <>
      <TopBar
        title="Recap"
        left={
          <Link
            href="/roleplay"
            aria-label="Back to roleplays"
            className="flex size-touch-min items-center justify-center rounded-full text-ink active:bg-surface-soft"
          >
            <ChevronLeft aria-hidden size={24} strokeWidth={1.75} />
          </Link>
        }
      />
      {detail === undefined ? (
        <div className="px-base pt-lg">
          <ErrorBanner action={<RetryButton />}>We couldn&apos;t load this recap.</ErrorBanner>
        </div>
      ) : detail === null ? (
        <EmptyState
          icon={Theater}
          title="This recap isn't available"
          body="Your finished scenes are in the inbox."
          action={
            <Link
              href="/roleplay"
              className="inline-flex h-xxl w-full items-center justify-center rounded-sm bg-surface-strong px-lg text-button-md text-ink"
            >
              Go to roleplays
            </Link>
          }
        />
      ) : (
        <RecapView detail={detail} />
      )}
    </>
  );
}
