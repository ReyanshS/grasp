"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";
import { fetchDailyPrompt, readCachedPrompt, rerollDailyPrompt, type DailyPrompt } from "@/lib/daily-prompt";
import { localDateString } from "@/lib/format";
import { isQueuedRecording } from "@/lib/upload-queue";
import { useQueuedItems } from "@/hooks/useUploadQueue";
import { useLocalBlobUrl } from "@/hooks/useLocalBlobUrl";
import { useProfileStats } from "@/hooks/useProfileStats";
import { stopPlayback } from "@/lib/audio-manager";
import { UploadStatusBanner } from "@/components/UploadStatusBanner";
import { DoneCard, PromptCard, PromptCardSkeleton, type TodaysRecording } from "@/components/home/PromptCard";
import { ShareSettings } from "@/components/record/ShareSettings";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";

type SavedToday = { id: string; durationMs: number; storagePath: string; share: NonNullable<TodaysRecording["share"]> };

/**
 * Today's answer as the server saw it. `queueLen` is the upload-queue size when it was fetched:
 * if the queue has changed since, an upload may have just finished and this is out of date.
 */
type SavedState = { row: SavedToday | null; src: string | null; error: boolean; queueLen: number | null };

const noSubscribe = () => () => {};

/** Home's main block. Client-side because only the phone knows the student's local date. */
export function TodayPanel() {
  const localDate = useSyncExternalStore(noSubscribe, () => localDateString(), () => "");
  const [prompt, setPrompt] = useState<DailyPrompt | null>(null);
  const [loadError, setLoadError] = useState(false);
  // null = still loading. The record button never shows until this has loaded.
  const [saved, setSaved] = useState<SavedState | null>(null);
  const [rerollOpen, setRerollOpen] = useState(false);
  const [rerolling, setRerolling] = useState(false);
  const [rerollError, setRerollError] = useState<string | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const stats = useProfileStats();

  const queued = useQueuedItems();
  const queuedToday = queued?.filter(isQueuedRecording).find((item) => item.localDate === localDate) ?? null;
  const queuedSrc = useLocalBlobUrl(queuedToday?.id ?? null);
  const queueLen = queued?.length ?? null;

  const load = useCallback(async (forQueueLen: number | null) => {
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
    // supabase-js retries a failed read for about 7 s; the placeholder card shows meanwhile.
    const { data, error } = await supabase
      .from("recordings")
      .select("id, duration_ms, storage_path, is_public, hidden_at, recording_groups(group_id, groups(name))")
      .eq("local_date", localDate)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(
        (result) => result,
        () => ({ data: null, error: true as const }),
      );
    if (error) {
      // Unknown, not "not answered": show an error, never the record button.
      setSaved({ row: null, src: null, error: true, queueLen: forQueueLen });
      return;
    }
    if (!data) {
      setSaved({ row: null, src: null, error: false, queueLen: forQueueLen });
      return;
    }
    const { data: signed } = await supabase.storage.from("recordings").createSignedUrl(data.storage_path, 600);
    setSaved({
      row: {
        id: data.id,
        durationMs: data.duration_ms,
        storagePath: data.storage_path,
        share: {
          isPublic: data.is_public,
          groupIds: data.recording_groups.map((g) => g.group_id),
          groupNames: data.recording_groups.map((g) => g.groups?.name ?? "").filter(Boolean),
          hidden: data.hidden_at !== null,
        },
      },
      src: signed?.signedUrl ?? null,
      error: false,
      queueLen: forQueueLen,
    });
  }, [localDate]);

  // Fetch from Supabase on mount and whenever the queue finishes an upload.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => void load(queueLen), [load, queueLen]);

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

  const liveDone: TodaysRecording | null = queuedToday
    ? { id: queuedToday.id, durationMs: queuedToday.durationMs, src: queuedSrc, share: null }
    : saved?.row
      ? { id: saved.row.id, durationMs: saved.row.durationMs, src: saved.src, share: saved.row.share }
      : null;

  // When today's answer finishes uploading it leaves the queue a moment before the refetch returns.
  // Keep showing the last answer through that gap instead of flashing the record button.
  const fresh = saved !== null && saved.queueLen === queueLen;
  const [lastDone, setLastDone] = useState<TodaysRecording | null>(null);
  if (liveDone ? liveDone.id !== lastDone?.id : fresh && lastDone !== null) setLastDone(liveDone);
  const done = liveDone ?? (fresh ? null : lastDone);
  // Both today's prompt and today's answer status are known.
  const ready = prompt !== null && saved !== null && queued !== null;
  const streak = stats && localDate ? { days: stats.days, week: stats.week, today: localDate } : null;

  return (
    <div className="flex flex-col gap-base">
      <UploadStatusBanner />

      <div className="px-base">
        {loadError && !prompt ? (
          <ErrorBanner
            action={
              <Button variant="tertiary" className="-ml-sm" onClick={() => void load(queueLen)}>
                Try again
              </Button>
            }
          >
            We couldn&apos;t load today&apos;s prompt. Check your connection.
          </ErrorBanner>
        ) : !ready ? (
          <PromptCardSkeleton />
        ) : done ? (
          <DoneCard prompt={prompt} done={done} streak={streak} onShare={() => setShareOpen(true)} />
        ) : saved.error ? (
          <ErrorBanner
            action={
              <Button variant="tertiary" className="-ml-sm" onClick={() => void load(queueLen)}>
                Try again
              </Button>
            }
          >
            We couldn&apos;t check today&apos;s answer. Check your connection.
          </ErrorBanner>
        ) : (
          <PromptCard prompt={prompt} onReroll={() => setRerollOpen(true)} />
        )}
      </div>

      <BottomSheet
        open={shareOpen}
        onClose={() => {
          stopPlayback();
          setShareOpen(false);
        }}
        title="Who can hear this"
      >
        {done?.share && (
          <ShareSettings
            key={done.id}
            recordingId={done.id}
            initial={{ isPublic: done.share.isPublic, groupIds: done.share.groupIds }}
            hidden={done.share.hidden}
            onSaved={(value, groupNames) =>
              setSaved((current) =>
                current?.row
                  ? { ...current, row: { ...current.row, share: { ...current.row.share, ...value, groupNames } } }
                  : current,
              )
            }
          />
        )}
      </BottomSheet>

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
