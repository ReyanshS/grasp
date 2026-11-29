"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";
import { fetchDailyPrompt, readCachedPrompt, rerollDailyPrompt, type DailyPrompt } from "@/lib/daily-prompt";
import { localDateString } from "@/lib/format";
import { isQueuedRecording } from "@/lib/upload-queue";
import { useQueuedItems } from "@/hooks/useUploadQueue";
import { useLocalBlobUrl } from "@/hooks/useLocalBlobUrl";
import { RecordLink } from "@/components/audio/RecordButton";
import { UploadStatusBanner } from "@/components/UploadStatusBanner";
import { PromptCard, PromptCardSkeleton, type TodaysRecording } from "@/components/home/PromptCard";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";

type SavedToday = { id: string; durationMs: number; storagePath: string };

const noSubscribe = () => () => {};

/** Home's main block. Client-side because only the phone knows the student's local date. */
export function TodayPanel() {
  const localDate = useSyncExternalStore(noSubscribe, () => localDateString(), () => "");
  const [prompt, setPrompt] = useState<DailyPrompt | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [saved, setSaved] = useState<{ row: SavedToday | null; src: string | null } | null>(null);
  const [rerollOpen, setRerollOpen] = useState(false);
  const [rerolling, setRerolling] = useState(false);
  const [rerollError, setRerollError] = useState<string | null>(null);

  const queued = useQueuedItems();
  const queuedToday = queued?.filter(isQueuedRecording).find((item) => item.localDate === localDate) ?? null;
  const queuedSrc = useLocalBlobUrl(queuedToday?.id ?? null);

  const load = useCallback(async () => {
    if (!localDate) return;
    const supabase = createClient();
    setLoadError(false);
    try {
      setPrompt(await fetchDailyPrompt(supabase, localDate));
    } catch {
      const cached = readCachedPrompt(localDate);
      if (cached) setPrompt(cached);
      else setLoadError(true);
    }

    // Today's saved recording (latest), with a signed URL ready before anyone taps play.
    const { data } = await supabase
      .from("recordings")
      .select("id, duration_ms, storage_path")
      .eq("local_date", localDate)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (!data) {
      setSaved({ row: null, src: null });
      return;
    }
    const { data: signed } = await supabase.storage.from("recordings").createSignedUrl(data.storage_path, 600);
    setSaved({
      row: { id: data.id, durationMs: data.duration_ms, storagePath: data.storage_path },
      src: signed?.signedUrl ?? null,
    });
  }, [localDate]);

  // Fetch from Supabase on mount and whenever the queue finishes an upload.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => void load(), [load, queued?.length]);

  async function reroll() {
    setRerolling(true);
    setRerollError(null);
    try {
      setPrompt(await rerollDailyPrompt(createClient(), localDate));
      setRerollOpen(false);
    } catch {
      setRerollError("Couldn't get a new prompt. Check your connection and try again.");
    } finally {
      setRerolling(false);
    }
  }

  const done: TodaysRecording | null = queuedToday
    ? { id: queuedToday.id, durationMs: queuedToday.durationMs, src: queuedSrc }
    : saved?.row
      ? { id: saved.row.id, durationMs: saved.row.durationMs, src: saved.src }
      : null;

  return (
    <div className="flex flex-col gap-lg">
      <UploadStatusBanner />

      <div className="px-base">
        {loadError && !prompt ? (
          <ErrorBanner
            action={
              <Button variant="tertiary" className="-ml-sm" onClick={() => void load()}>
                Try again
              </Button>
            }
          >
            We couldn&apos;t load today&apos;s prompt. Check your connection.
          </ErrorBanner>
        ) : prompt ? (
          <PromptCard prompt={prompt} done={done} onReroll={() => setRerollOpen(true)} />
        ) : (
          <PromptCardSkeleton />
        )}
      </div>

      {prompt && (
        <div className="flex flex-col items-center gap-md pt-sm">
          <RecordLink
            href={`/record?prompt=${prompt.id}`}
            label={done ? "Record another answer" : "Record your answer"}
          />
          <p className="text-micro-label uppercase text-muted">{done ? "Record again" : "Tap to answer"}</p>
        </div>
      )}

      <BottomSheet open={rerollOpen} onClose={() => setRerollOpen(false)} title="Get a new prompt?">
        <p className="text-body-md text-body">
          You can change today&apos;s prompt {prompt?.rerolls_left === 1 ? "1 more time" : `${prompt?.rerolls_left ?? 0} times`}.
        </p>
        {rerollError && (
          <div className="mt-md">
            <ErrorBanner>{rerollError}</ErrorBanner>
          </div>
        )}
        <div className="mt-lg flex flex-col gap-sm">
          <Button variant="secondary" pending={rerolling} onClick={() => void reroll()}>
            New prompt
          </Button>
          <Button variant="tertiary" onClick={() => setRerollOpen(false)}>
            Keep this one
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
