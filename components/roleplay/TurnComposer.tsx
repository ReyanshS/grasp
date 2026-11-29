"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRecorder } from "@/hooks/useRecorder";
import { retryUploads } from "@/hooks/useUploadQueue";
import { stopPlayback } from "@/lib/audio-manager";
import { formatDuration, localDateString } from "@/lib/format";
import { noSubscribe, readExplained, rememberExplained } from "@/lib/mic-explained";
import { TURN_MAX_MS, TURN_MIN_MS, type RoleplayDetail } from "@/lib/roleplay";
import { enqueue, type QueuedTurnSummary } from "@/lib/upload-queue";
import { AudioPlayer } from "@/components/audio/AudioPlayer";
import { LevelMeter } from "@/components/audio/LevelMeter";
import { RecordButton } from "@/components/audio/RecordButton";
import { MicDenied, MicExplainer, MicUnavailable } from "@/components/record/MicScreens";
import { YourTurnTag } from "@/components/roleplay/YourTurnTag";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";

const FINAL_SECONDS_MS = 10_000;

type RecordComposerProps = {
  detail: RoleplayDetail;
  /** Saved on this phone; upload is under way. */
  onSent: (item: QueuedTurnSummary) => void;
  /** True while there's a take that hasn't been sent (so leaving can ask first). */
  onTakeChange: (hasTake: boolean) => void;
};

/**
 * The "your turn" composer: 64px record button, 45 s limit, level meter, then play back,
 * re-record or send. Only rendered when it's the student's turn; the database checks again.
 */
export function RecordComposer({ detail, onSent, onTakeChange }: RecordComposerProps) {
  const recorder = useRecorder({ maxMs: TURN_MAX_MS });
  const explainedBefore = useSyncExternalStore(noSubscribe, readExplained, () => false);
  const [overlay, setOverlay] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const { status, permission, result, elapsedMs } = recorder;
  const recording = status === "recording";
  const stopping = status === "stopping";
  const recorded = status === "recorded" && result !== null;
  const tooShort = recorded && result.durationMs < TURN_MIN_MS;
  const finalSeconds = recording && TURN_MAX_MS - elapsedMs <= FINAL_SECONDS_MS;
  const turnIndex = detail.turns.length;

  useEffect(() => onTakeChange(recorded), [recorded, onTakeChange]);

  function onRecordPress() {
    if (stopping) return;
    if (recording) {
      recorder.stop();
      return;
    }
    if (status === "denied" || status === "unavailable") {
      setOverlay(true);
      return;
    }
    // Explain before the browser's own prompt, the first time on this phone.
    if (permission !== "granted" && !explainedBefore) {
      setOverlay(true);
      return;
    }
    stopPlayback();
    void recorder.start();
  }

  async function send() {
    if (!result || tooShort) return;
    setSending(true);
    setSendError(null);
    const turn = {
      kind: "turn" as const,
      id: crypto.randomUUID(),
      userId: detail.me.id,
      roleplayId: detail.id,
      turnIndex,
      localDate: localDateString(),
      mimeType: result.mimeType,
      durationMs: result.durationMs,
      peaks: result.peaks,
    };
    try {
      // On this phone first. After this line the turn can't be lost.
      await enqueue({ ...turn, blob: result.blob });
    } catch {
      setSending(false);
      setSendError("Couldn't save on this phone. Check that it has free space, then try again.");
      return;
    }
    stopPlayback();
    onSent({ ...turn, createdAt: Date.now(), attempts: 0 });
    // Upload now; the bubble shows "Sending…" until it lands. Retries happen in the background.
    void retryUploads().catch(() => undefined);
  }

  // ---------- mic permission (full screen, over the turn screen) ----------
  if (overlay) {
    const close = () => setOverlay(false);
    return (
      <div className="fixed inset-0 z-30 mx-auto flex w-full max-w-app flex-col overflow-y-auto bg-canvas">
        {status === "unavailable" ? (
          <MicUnavailable onClose={close} />
        ) : status === "denied" ? (
          <MicDenied onCheckAgain={() => void recorder.requestMic().then((ok) => ok && close())} onClose={close} pending={false} />
        ) : (
          <MicExplainer
            pending={status === "requesting"}
            onAllow={() => {
              void recorder.requestMic().then((ok) => {
                if (!ok) return; // denied: this overlay switches to the fix-it steps
                rememberExplained();
                close();
              });
            }}
            onNotNow={close}
          />
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-md">
      <div className="flex items-center justify-between gap-md">
        <span className="flex items-center gap-sm">
          <YourTurnTag />
          <span className="text-caption-sm text-muted">
            Turn {turnIndex + 1} of {detail.totalTurns}
          </span>
        </span>
        <span className="text-title-md text-ink tabular-nums" aria-live="off">
          {formatDuration(recorded ? result.durationMs : elapsedMs)}
          <span className={finalSeconds ? "text-ink" : "text-muted"}> / {formatDuration(TURN_MAX_MS)}</span>
        </span>
      </div>

      {recorded ? (
        <>
          <div className="rounded-md bg-surface-soft p-md">
            <AudioPlayer id={`take-${detail.id}`} src={result.url} durationMs={result.durationMs} label="your take" />
          </div>
          {sendError && <ErrorBanner>{sendError}</ErrorBanner>}
          <div className="flex gap-md">
            <Button
              variant="secondary"
              className="flex-1"
              disabled={sending}
              onClick={() => {
                stopPlayback();
                recorder.reset();
              }}
            >
              Re-record
            </Button>
            <Button className="flex-1" pending={sending} disabled={tooShort} onClick={() => void send()} aria-describedby="send-why">
              Send turn
            </Button>
          </div>
          {tooShort && (
            <p id="send-why" className="text-center text-body-sm text-muted">
              Record at least 2 seconds.
            </p>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center gap-md">
          <LevelMeter levels={recorder.levels} active={recording} />
          <RecordButton
            size="sm"
            recording={recording || stopping}
            disabled={status === "requesting" || stopping}
            label={recording ? "Stop recording" : stopping ? "Saving your take" : "Record your turn"}
            onPress={onRecordPress}
          />
          <p className="text-micro-label uppercase text-muted" aria-live="polite">
            {recording ? "Tap to stop" : stopping ? "Saving…" : "Tap to record"}
          </p>
          {status === "failed" && <ErrorBanner>That recording didn&apos;t work. Tap the button to try again.</ErrorBanner>}
        </div>
      )}
    </div>
  );
}
