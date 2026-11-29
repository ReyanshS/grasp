import { toPeaks } from "@/hooks/useRecorder";

/** Same tick as the live level meter, so a decoded waveform looks like a recorded one. */
const WINDOW_SECONDS = 0.05;

/**
 * Neutral waveform for a clip that can't be decoded (or while one is being measured).
 * A gentle, even shape, so it reads as "audio" without pretending to be this clip's real shape.
 */
export const PLACEHOLDER_PEAKS: readonly number[] = [
  30, 42, 55, 48, 62, 70, 58, 45, 52, 66, 74, 60, 48, 40, 52, 38,
];

type OfflineContextConstructor = typeof OfflineAudioContext;

/** An offline context only decodes: it never takes over the phone's audio (unlike AudioContext on iOS). */
function offlineContextClass(): OfflineContextConstructor | null {
  if (typeof window === "undefined") return null;
  const w = window as Window & { webkitOfflineAudioContext?: OfflineContextConstructor };
  return window.OfflineAudioContext ?? w.webkitOfflineAudioContext ?? null;
}

/**
 * Downloads a clip and measures its waveform: RMS per 50 ms window, scaled like the live meter,
 * then grouped into bars with the loudest = 100 (`toPeaks`). Throws if the file can't be decoded.
 */
export async function measurePeaks(src: string, signal?: AbortSignal): Promise<number[]> {
  const Ctx = offlineContextClass();
  if (!Ctx) throw new Error("Web Audio isn't available.");

  const response = await fetch(src, { signal });
  if (!response.ok) throw new Error(`Download failed (${response.status}).`);
  const data = await response.arrayBuffer();

  const context = new Ctx(1, 1, 44_100);
  const audio = await context.decodeAudioData(data);
  const channel = audio.getChannelData(0);
  const size = Math.max(1, Math.round(audio.sampleRate * WINDOW_SECONDS));
  const levels: number[] = [];
  for (let start = 0; start < channel.length; start += size) {
    const end = Math.min(channel.length, start + size);
    let sum = 0;
    for (let i = start; i < end; i++) {
      const v = channel[i] ?? 0;
      sum += v * v;
    }
    levels.push(Math.min(1, Math.sqrt(sum / (end - start)) * 4));
  }
  const peaks = toPeaks(levels);
  if (peaks.length === 0) throw new Error("The clip is empty.");
  return peaks;
}
