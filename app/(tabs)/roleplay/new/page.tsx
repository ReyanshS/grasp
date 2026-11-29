import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { fetchTopicsAndScenes } from "@/lib/roleplay";
import { createClient } from "@/lib/supabase/server";
import { TopBar } from "@/components/TopBar";
import { SceneBrowser } from "@/components/roleplay/SceneBrowser";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { RetryButton } from "@/components/ui/RetryButton";

export const metadata: Metadata = { title: "Pick a scene · Grasp" };

/** Pushed screen: topic chips + scene cards. Tab bar stays. */
export default async function NewRoleplayPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  await requireProfile();
  const requested = Number((await searchParams).topic);
  const data = await fetchTopicsAndScenes(await createClient()).catch(() => null);

  const back = (
    <Link
      href="/roleplay"
      aria-label="Back to roleplays"
      className="flex size-touch-min items-center justify-center rounded-full text-ink active:bg-surface-soft"
    >
      <ChevronLeft aria-hidden size={24} strokeWidth={1.75} />
    </Link>
  );

  return (
    <>
      <TopBar title="Pick a scene" left={back} />
      <div className="pt-sm pb-lg">
        {!data ? (
          <div className="px-base pt-lg">
            <ErrorBanner action={<RetryButton />}>We couldn&apos;t load the scenes.</ErrorBanner>
          </div>
        ) : (
          <SceneBrowser
            topics={data.topics}
            scenes={data.scenes}
            initialTopicId={data.topics.some((t) => t.id === requested) ? requested : (data.topics[0]?.id ?? 0)}
          />
        )}
      </div>
    </>
  );
}
