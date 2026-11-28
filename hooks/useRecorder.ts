"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

/**
 * The ONLY place in the app that touches MediaRecorder / getUserMedia.
 *
 * Format: audio/mp4 first, then audio/webm;codecs=opus (CLAUDE.md). The format the recorder
 * actually used (recorder.mimeType, e.g. "audio/mp4;codecs=mp4a.40.2") is returned with every
 * result and must be stored with the recording.
 */

export const PREFERRED_MIME_TYPES = ["audio/mp4", "audio/webm;codecs=opus"] as const;

export type RecorderStatus =
  | "idle" // nothing requested yet
  | "requesting" // waiting for the mic permission prompt
  | "denied" // the student (or the OS) blocked the mic
  | "unavailable" // no mic, insecure page (http), or no MediaRecorder
  | "ready" // mic open, not recording
  | "recording"
  | "stopping" // stopped; waiting for the browser to finish writing the file
  | "recorded" // a take is ready to review
  | "failed"; // the take came back empty; ask to try again

export type MicPermission = "granted" | "denied" | "prompt" | "unknown";

export type RecordingResult = {
  blob: Blob;
  /** What the recorder actually produced. Store this. */
  mimeType: string;
  durationMs: number;
  /** Object URL for local playback. Revoked on reset/unmount. */
  url: string;
  /** Recorder event order, e.g. "stop data:48211" (for debugging Safari). */
  events: string;
  /** Waveform thumbnail: PEAK_BARS bar heights, 0–100, loudest bar = 100. Empty if no levels were measured. */
  peaks: number[];
};

export const PEAK_BARS = 48;

/** Every level sample from a take (0–1, one per tick) -> PEAK_BARS bars scaled so the loudest is 100. */
export function toPeaks(samples: readonly number[], bars = PEAK_BARS): number[] {
  if (samples.length === 0) return [];
  const count = Math.min(bars, samples.length);
  const raw = Array.from({ length: count }, (_, i) => {
    const from = Math.floor((i * samples.length) / count);
    const to = Math.max(from + 1, Math.floor(((i + 1) * samples.length) / count));
    return Math.max(...samples.slice(from, to));
  });
  const loudest = Math.max(...raw);
  if (loudest <= 0) return raw.map(() => 0);
  return raw.map((v) => Math.round((v / loudest) * 100));
}

export const LEVEL_BARS = 32;
const TICK_MS = 50;
/** How long to wait after "stop" for the audio to arrive. iOS Safari can take a while on long takes. */
const FINALIZE_TIMEOUT_MS = 5000;
const FINALIZE_POLL_MS = 100;

type AudioContextCtor = typeof AudioContext;

function getAudioContextCtor(): AudioContextCtor | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as Window & { webkitAudioContext?: AudioContextCtor };
  return window.AudioContext ?? w.webkitAudioContext;
}

/** First supported type from the preference list, or "" to let the browser choose. */
export function pickMimeType(preferred: readonly string[] = PREFERRED_MIME_TYPES): string {
  if (typeof MediaRecorder === "undefined") return "";
  return preferred.find((type) => MediaRecorder.isTypeSupported(type)) ?? "";
}

/** "audio/mp4;codecs=mp4a.40.2" -> "audio/mp4" (what Storage accepts as content type). */
export function baseMimeType(mimeType: string): string {
  return mimeType.split(";")[0]?.trim() ?? mimeType;
}

function canRecordHere(): boolean {
  return (
    typeof window !== "undefined" &&
    window.isSecureContext &&
    typeof navigator.mediaDevices?.getUserMedia === "function" &&
    typeof MediaRecorder !== "undefined"
  );
}

type UseRecorderOptions = {
  /** 90_000 for daily prompts, 45_000 for roleplay turns. */
  maxMs: number;
};

const noSubscribe = () => () => {};

export function useRecorder({ maxMs }: UseRecorderOptions) {
  // Checked during render (server assumes yes, so hydration matches).
  const supported = useSyncExternalStore(noSubscribe, canRecordHere, () => true);
  const [rawStatus, setStatus] = useState<RecorderStatus>("idle");
  const status: RecorderStatus = supported ? rawStatus : "unavailable";
  const [permission, setPermission] = useState<MicPermission>("unknown");
  const [elapsedMs, setElapsedMs] = useState(0);
  const [levels, setLevels] = useState<number[]>(() => Array<number>(LEVEL_BARS).fill(0));
  const [result, setResult] = useState<RecordingResult | null>(null);
  /** Technical details of the last failed take (shown on screen in development only). */
  const [failureDetail, setFailureDetail] = useState<string | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const eventsRef = useRef<string[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedAtRef = useRef(0);
  const elapsedRef = useRef(0);
  /** Every level sample of the current take, for the waveform thumbnail. */
  const takeLevelsRef = useRef<number[]>([]);
  const resultUrlRef = useRef<string | null>(null);

  // Track the browser's permission state where the Permissions API supports "microphone".
  useEffect(() => {
    if (!canRecordHere()) return;
    let permissionStatus: PermissionStatus | undefined;
    const update = () => {
      if (!permissionStatus) return;
      const state = permissionStatus.state;
      setPermission(state);
      if (state === "denied") setStatus("denied");
    };
    navigator.permissions
      ?.query({ name: "microphone" as PermissionName })
      .then((ps) => {
        permissionStatus = ps;
        update();
        ps.addEventListener("change", update);
      })
      .catch(() => setPermission("unknown"));
    return () => permissionStatus?.removeEventListener("change", update);
  }, []);

  const stopMeter = useCallback(() => {
    if (tickRef.current) clearInterval(tickRef.current);
    tickRef.current = null;
    analyserRef.current = null;
    void audioCtxRef.current?.close().catch(() => undefined);
    audioCtxRef.current = null;
  }, []);

  const releaseMic = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  /** Opens the mic (shows the browser prompt if needed). Call from a tap. */
  const requestMic = useCallback(async (): Promise<boolean> => {
    if (!canRecordHere()) {
      setStatus("unavailable");
      return false;
    }
    // Reuse the open mic only if it's still live. iOS can end or mute the track (another app,
    // a phone call, the screen locking), and a dead track records nothing.
    const track = streamRef.current?.getAudioTracks()[0];
    if (track && track.readyState === "live" && !track.muted && track.enabled) return true;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setStatus("requesting");
    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      setPermission("granted");
      setStatus("ready");
      return true;
    } catch (error) {
      const name = error instanceof DOMException ? error.name : "";
      if (name === "NotAllowedError" || name === "SecurityError") {
        setPermission("denied");
        setStatus("denied");
      } else {
        setStatus("unavailable");
      }
      return false;
    }
  }, []);

  const stop = useCallback(() => {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state === "inactive") return;
    // Freeze the timer and meter; the file is written after this.
    if (tickRef.current) clearInterval(tickRef.current);
    tickRef.current = null;
    setStatus("stopping");
    recorder.stop();
  }, []);

  /** Starts a take. The optional mimeType override is for format testing; the app uses the default. */
  const start = useCallback(
    async (mimeTypeOverride?: string) => {
      // Level meter: create and resume the AudioContext synchronously inside the tap,
      // before any await, or iOS keeps it suspended.
      const Ctor = getAudioContextCtor();
      const ctx = Ctor ? new Ctor() : null;
      void ctx?.resume().catch(() => undefined);

      if (!(await requestMic()) || !streamRef.current) {
        void ctx?.close().catch(() => undefined);
        return;
      }
      const stream = streamRef.current;

      if (ctx) {
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 1024;
        ctx.createMediaStreamSource(stream).connect(analyser);
        audioCtxRef.current = ctx;
        analyserRef.current = analyser;
      }

      const mimeType = mimeTypeOverride ?? pickMimeType();
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];
      eventsRef.current = [];
      setFailureDetail(null);
      let finalized = false;
      const trackInfo = () => {
        const t = stream.getAudioTracks()[0];
        return t ? `track=${t.readyState}${t.muted ? ",muted" : ""}${t.enabled ? "" : ",disabled"}` : "track=none";
      };
      // Safari can deliver the final dataavailable AFTER the stop event, and on long takes it can
      // take a while. Build the file once the last data has arrived; never on a fixed short timer.
      const finalize = () => {
        if (finalized) return;
        finalized = true;
        stopMeter();
        setLevels(Array<number>(LEVEL_BARS).fill(0));
        const type = recorder.mimeType || mimeType || "audio/mp4";
        const blob = new Blob(chunksRef.current, { type });
        if (blob.size === 0) {
          // Never hand back an empty recording.
          setFailureDetail(
            `type=${type} events=[${eventsRef.current.join(" ")}] ${trackInfo()} elapsed=${Math.round(elapsedRef.current)}ms`,
          );
          setStatus("failed");
          return;
        }
        const url = URL.createObjectURL(blob);
        resultUrlRef.current = url;
        setResult({
          blob,
          mimeType: type,
          durationMs: Math.min(elapsedRef.current, maxMs),
          url,
          events: eventsRef.current.join(" "),
          peaks: toPeaks(takeLevelsRef.current),
        });
        setStatus("recorded");
      };
      recorder.ondataavailable = (event) => {
        eventsRef.current.push(`data:${event.data.size}`);
        if (event.data.size > 0) chunksRef.current.push(event.data);
        if (recorder.state === "inactive" && chunksRef.current.length > 0) finalize();
      };
      recorder.onerror = (event) => {
        const error = (event as Event & { error?: DOMException }).error;
        eventsRef.current.push(`error:${error?.name ?? "unknown"}`);
      };
      recorder.onstop = () => {
        eventsRef.current.push("stop");
        // Wait for the data (up to 5 s), then finish. Only then is an empty take a failure.
        const stoppedAt = performance.now();
        const waitForData = () => {
          if (finalized) return;
          if (chunksRef.current.length > 0 || performance.now() - stoppedAt >= FINALIZE_TIMEOUT_MS) finalize();
          else setTimeout(waitForData, FINALIZE_POLL_MS);
        };
        setTimeout(waitForData, FINALIZE_POLL_MS);
      };
      recorderRef.current = recorder;

      // No timeslice: Safari's most reliable mode is one blob delivered at stop.
      recorder.start();
      startedAtRef.current = performance.now();
      elapsedRef.current = 0;
      takeLevelsRef.current = [];
      setElapsedMs(0);
      setStatus("recording");

      const samples = new Float32Array(analyserRef.current?.fftSize ?? 0);
      tickRef.current = setInterval(() => {
        const elapsed = performance.now() - startedAtRef.current;
        elapsedRef.current = elapsed;
        setElapsedMs(Math.min(elapsed, maxMs));

        const analyser = analyserRef.current;
        if (analyser) {
          analyser.getFloatTimeDomainData(samples);
          let sum = 0;
          for (const s of samples) sum += s * s;
          const rms = Math.sqrt(sum / samples.length);
          // Speech RMS is roughly 0.01–0.3; scale so normal talking fills most of the meter.
          const level = Math.min(1, rms * 4);
          takeLevelsRef.current.push(level);
          setLevels((prev) => [...prev.slice(1), level]);
        }

        if (elapsed >= maxMs) stop();
      }, TICK_MS);
    },
    [maxMs, requestMic, stop, stopMeter],
  );

  /** Throws away the current take (re-record). Keeps the mic open. */
  const reset = useCallback(() => {
    if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    resultUrlRef.current = null;
    setResult(null);
    setElapsedMs(0);
    setStatus(streamRef.current ? "ready" : "idle");
  }, []);

  // Clean up on unmount: stop recording, close the mic (removes the red mic indicator), free memory.
  useEffect(
    () => () => {
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;
        recorder.stop();
      }
      stopMeter();
      releaseMic();
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    },
    [releaseMic, stopMeter],
  );

  return {
    status,
    permission,
    elapsedMs,
    maxMs,
    levels,
    result,
    requestMic,
    start,
    stop,
    reset,
    releaseMic,
    failureDetail,
  };
}
