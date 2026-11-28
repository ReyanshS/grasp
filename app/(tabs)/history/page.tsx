import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { loadMyRecordings } from "@/lib/recordings";
import { createClient } from "@/lib/supabase/server";
import { TopBar } from "@/components/TopBar";
import { HistoryList } from "@/components/history/HistoryList";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { RetryButton } from "@/components/ui/RetryButton";

export const metadata: Metadata = { title: "Your recordings · Grasp" };

/** Pushed screen: back to Profile, tab bar stays. */
export default async function HistoryPage() {
  await requireProfile();
  const { recordings, error } = await loadMyRecordings(await createClient(), 200);

  return (
    <>
      <TopBar
        title="Your recordings"
        left={
          <Link
            href="/profile"
            aria-label="Back to profile"
            className="flex size-touch-min items-center justify-center rounded-full text-ink active:bg-surface-soft"
          >
            <ChevronLeft aria-hidden size={24} strokeWidth={1.75} />
          </Link>
        }
      />
      {error ? (
        <div className="px-base pt-lg">
          <ErrorBanner action={<RetryButton />}>We couldn&apos;t load your recordings.</ErrorBanner>
        </div>
      ) : (
        <HistoryList recordings={recordings} />
      )}
    </>
  );
}
