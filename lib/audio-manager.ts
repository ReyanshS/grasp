/**
 * One shared <audio> element for the whole app, so only one clip plays at a time.
 * toggle() must be called directly from a tap (iOS only plays media inside a user gesture),
 * so the clip's URL has to be ready before the tap.
 */

export type PlaybackState = {
  ownerId: string | null;
  playing: boolean;
  currentMs: number;
  failedId: string | null;
};

const IDLE: PlaybackState = { ownerId: null, playing: false, currentMs: 0, failedId: null };

let audio: HTMLAudioElement | null = null;
let state: PlaybackState = IDLE;
const listeners = new Set<() => void>();

function setState(next: Partial<PlaybackState>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

function element(): HTMLAudioElement {
  if (audio) return audio;
  audio = new Audio();
  audio.preload = "auto";
  audio.addEventListener("playing", () => setState({ playing: true }));
  audio.addEventListener("pause", () => setState({ playing: false }));
  audio.addEventListener("ended", () => setState({ playing: false, currentMs: 0 }));
  audio.addEventListener("timeupdate", () => setState({ currentMs: (audio?.currentTime ?? 0) * 1000 }));
  audio.addEventListener("error", () => setState({ playing: false, failedId: state.ownerId }));
  return audio;
}

export function subscribePlayback(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getPlayback(): PlaybackState {
  return state;
}

export function getServerPlayback(): PlaybackState {
  return IDLE;
}

/** Play/pause the clip owned by `ownerId`. Starting a new clip stops the current one. */
export function togglePlayback(ownerId: string, src: string) {
  const el = element();
  if (state.ownerId === ownerId && el.src) {
    if (el.paused) void el.play().catch(() => setState({ failedId: ownerId }));
    else el.pause();
    return;
  }
  el.pause();
  el.src = src;
  setState({ ownerId, playing: false, currentMs: 0, failedId: null });
  void el.play().catch(() => setState({ failedId: ownerId }));
}

/** Stop whatever is playing (e.g. before recording). */
export function stopPlayback() {
  audio?.pause();
  setState({ ownerId: null, playing: false, currentMs: 0 });
}
