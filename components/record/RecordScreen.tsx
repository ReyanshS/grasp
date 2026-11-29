"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { X } from "lucide-react";
import { useGroups } from "@/hooks/useGroups";
import { useRecorder } from "@/hooks/useRecorder";
import { retryUploads } from "@/hooks/useUploadQueue";
import { stopPlayback } from "@/lib/audio-manager";
import { PRIVATE, type Visibility } from "@/lib/feed";
import { formatDuration, localDateString } from "@/lib/format";
import { noSubscribe, readExplained, rememberExplained } from "@/lib/mic-explained";
import { enqueue, listQueue } from "@/lib/upload-queue";
import { AudioPlayer } from "@/components/audio/AudioPlayer";
import { LevelMeter } from "@/components/audio/LevelMeter";
import { RecordButton } from "@/components/audio/RecordButton";
import { MicDenied, MicExplainer, MicUnavailable } from "@/components/record/MicScreens";
import { VisibilityPicker } from "@/components/record/VisibilityPicker";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { showToast } from "@/components/ui/Toast";

const MAX_MS = 90_000;
const MIN_MS = 2_000;
const FINAL_SECONDS_MS = 10_000;
/** How long to wait for the upload before going back to Home. It keeps going in the background. */
const UPLOAD_WAIT_MS = 8_000;

type RecordScreenProps = {
  userId: string;
  prompt: { id: number; text: string };
};

export function RecordScreen({ userId, prompt }: RecordScreenProps) {
  const router = useRouter();
  const recorder = useRecorder({ maxMs: MAX_MS });
  // iOS Safari often reports "prompt" again after an earlier Allow, so remember that we explained.
  const explainedBefore = useSyncExternalStore(noSubscribe, readExplained, () => false);
  const [explainerDismissed, setExplainerDismissed] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  // Only me by default, every time (most users are minors; sharing is a choice per recording).
  const [visibility, setVisibility] = useState<Visibility>(PRIVATE);
  const { groups } = useGroups();
  // null while groups load (the picker shows placeholder chips).
  const joinedGroups = groups?.filter((g) => g.isMember) ?? null;

  const { status, permission, result, elapsedMs } = recorder;
  const goHome = () => router.replace("/");

  function close() {
    if (result && !saving) setDiscardOpen(true);
    else goHome();
  }

  async function save() {
    if (!result || result.durationMs < MIN_MS) return;
    setSaving(true);
    setSaveError(null);
    const id = crypto.randomUUID();
    try {
      // Step 1: on this phone. After this line the recording can't be lost.
      await enqueue({
        kind: "recording",
        id,
        userId,
        promptId: prompt.id,
        promptText: prompt.text,
        localDate: localDateString(),
        mimeType: result.mimeType,
        durationMs: result.durationMs,
        peaks: result.peaks,
        blob: result.blob,
        isPublic: visibility.isPublic,
        groupIds: visibility.groupIds.filter((id) => joinedGroups?.some((g) => g.id === id)),
      });
    } catch {
      setSaving(false);
      setSaveError("Couldn't save on this phone. Check that it has free space, then try again.");
      return;
    }

    stopPlayback();
    // Step 2: try to upload now, but don't keep the student waiting.
    await Promise.race([retryUploads().catch(() => undefined), new Promise((r) => setTimeout(r, UPLOAD_WAIT_MS))]);
    const stillQueued = (await listQueue()).some((item) => item.id === id);
    showToast(stillQueued ? "Saved. Uploading when you're online." : "Saved.");
    router.replace("/");
    router.refresh();
  }

  // ---------- permission states ----------
  if (status === "unavailable") return <MicUnavailable onClose={goHome} />;
  if (status === "denied") {
    return <MicDenied onCheckAgain={() => void recorder.requestMic()} onClose={goHome} pending={false} />;
  }
  if (
    (status === "idle" || status === "requesting") &&
    permission !== "granted" &&
    !explainerDismissed &&
    !explainedBefore
  ) {
    return (
      <MicExplainer
        pending={status === "requesting"}
        onAllow={() => {
          void recorder.requestMic().then((ok) => {
            if (!ok) return;
            rememberExplained();
            setExplainerDismissed(true);
          });
        }}
        onNotNow={goHome}
      />
    );
  }

  // ---------- recording ----------
  const recording = status === "recording";
  const stopping = status === "stopping";
  const recorded = status === "recorded" && result !== null;
  const shown = recorded ? result.durationMs : elapsedMs;
  const finalSeconds = recording && MAX_MS - elapsedMs <= FINAL_SECONDS_MS;
  const tooShort = recorded && result.durationMs < MIN_MS;

  return (
    <div className="flex min-h-dvh flex-1 flex-col pt-safe">
      <div className="flex h-top-bar items-center px-xs">
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="flex size-touch-min items-center justify-center rounded-full text-ink active:bg-surface-soft"
        >
          <X aria-hidden size={24} strokeWidth={1.75} />
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center px-base pt-lg text-center">
        <p className="line-clamp-3 max-w-[32ch] text-display-sm text-ink">{prompt.text}</p>

        <div className="flex flex-1 flex-col items-center justify-center gap-xl py-section">
          <p className="text-timer-display text-ink tabular-nums" aria-live="off">
            {formatDuration(shown)}
            <span className={`text-display-sm ${finalSeconds ? "text-ink" : "text-muted"}`}> / {formatDuration(MAX_MS)}</span>
          </p>

          {!recorded && <LevelMeter levels={recorder.levels} active={recording} />}

          {!recorded && (
            <RecordButton
              recording={recording || stopping}
              disabled={status === "requesting" || stopping}
              label={recording ? "Stop recording" : stopping ? "Saving your take" : "Start recording"}
              onPress={() => {
                if (stopping) return;
                if (recording) recorder.stop();
                else {
                  stopPlayback();
                  void recorder.start();
                }
              }}
            />
          )}
          {!recorded && (
            <p className="text-micro-label uppercase text-muted" aria-live="polite">
              {recording ? "Tap to stop" : stopping ? "Saving…" : "Tap to start"}
            </p>
          )}

          {status === "failed" && (
            <ErrorBanner>
              That recording didn&apos;t work. Tap the button to try again.
              {process.env.NODE_ENV === "development" && recorder.failureDetail && (
                <span className="mt-xs block break-all text-caption-sm text-muted">{recorder.failureDetail}</span>
              )}
            </ErrorBanner>
          )}

          {recorded && (
            <div className="w-full rounded-md bg-surface-soft p-md">
              <AudioPlayer id="record-review" src={result.url} durationMs={result.durationMs} label="your recording" />
            </div>
          )}
        </div>
      </div>

      {recorded && (
        <div className="flex flex-col gap-sm px-base pb-[calc(var(--spacing-lg)+env(safe-area-inset-bottom))]">
          {saveError && <ErrorBanner>{saveError}</ErrorBanner>}
          {!tooShort && (
            <div className="pb-sm">
              <VisibilityPicker idBase="record-visibility" value={visibility} onChange={setVisibility} groups={joinedGroups} />
            </div>
          )}
          <div className="flex gap-md">
            <Button
              variant="secondary"
              className="flex-1"
              disabled={saving}
              onClick={() => {
                stopPlayback();
                recorder.reset();
              }}
            >
              Re-record
            </Button>
            <Button className="flex-1" pending={saving} disabled={tooShort} onClick={() => void save()} aria-describedby="save-why">
              Save
            </Button>
          </div>
          {tooShort && (
            <p id="save-why" className="text-center text-body-sm text-muted">
              Record at least 2 seconds.
            </p>
          )}
        </div>
      )}

      <BottomSheet open={discardOpen} onClose={() => setDiscardOpen(false)} title="Discard this recording?">
        <p className="text-body-md text-body">You haven&apos;t saved it yet.</p>
        <div className="mt-lg flex flex-col gap-sm">
          <Button variant="secondary" onClick={() => setDiscardOpen(false)}>
            Keep it
          </Button>
          <Button variant="destructive" onClick={goHome}>
            Discard
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
