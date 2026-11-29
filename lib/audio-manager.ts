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
  /** "Play all" is running (recap). */
  playingAll: boolean;
};

const IDLE: PlaybackState = { ownerId: null, playing: false, currentMs: 0, failedId: null, playingAll: false };

export type Clip = { id: string; src: string };

let audio: HTMLAudioElement | null = null;
let state: PlaybackState = IDLE;
/** The src the current owner started, so a late error from an earlier clip is ignored. */
let currentSrc = "";
/** Clips still to play after the current one ("Play all"). */
let upNext: Clip[] = [];
const listeners = new Set<() => void>();

function setState(next: Partial<PlaybackState>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

function element(): HTMLAudioElement {
  if (audio) return audio;
  audio = new Audio();
  audio.preload = "auto";
  // If it's audibly playing, it didn't fail (iOS can report a harmless error first).
  audio.addEventListener("playing", () => setState({ playing: true, failedId: null }));
  audio.addEventListener("pause", () => setState({ playing: false }));
  audio.addEventListener("ended", () => {
    const next = upNext.shift();
    if (next) {
      // Same element, already unlocked by the first tap, so iOS lets the next clip play.
      start(next);
      return;
    }
    setState({ playing: false, currentMs: 0, playingAll: false });
  });
  audio.addEventListener("timeupdate", () => {
    const playingNow = audio !== null && !audio.paused;
    setState({
      currentMs: (audio?.currentTime ?? 0) * 1000,
      ...(playingNow && state.failedId === state.ownerId ? { failedId: null } : {}),
    });
  });
  audio.addEventListener("error", () => {
    const el = audio;
    if (!el || el.src !== currentSrc) return; // from an earlier clip
    const code = el.error?.code;
    // Only network (2), decode (3) and unsupported source (4) are real failures; 1 = aborted.
    if (code !== MediaError.MEDIA_ERR_NETWORK && code !== MediaError.MEDIA_ERR_DECODE && code !== MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED) return;
    upNext = [];
    setState({ playing: false, failedId: state.ownerId, playingAll: false });
  });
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
    if (el.paused) void el.play().catch((error: unknown) => onPlayRejected(ownerId, error));
    else el.pause();
    return;
  }
  // Tapping another clip during "Play all" stops the run.
  upNext = [];
  start({ id: ownerId, src }, false);
}

function start(clip: Clip, playingAll = state.playingAll) {
  const el = element();
  el.pause();
  el.src = clip.src;
  currentSrc = el.src;
  setState({ ownerId: clip.id, playing: false, currentMs: 0, failedId: null, playingAll });
  void el.play().catch((error: unknown) => onPlayRejected(clip.id, error));
}

/** Plays clips one after another, from a tap. */
export function playAll(clips: readonly Clip[]) {
  const [first, ...rest] = clips;
  if (!first) return;
  upNext = rest;
  start(first, true);
}

/** AbortError = the load was interrupted or restarted (common on iOS); playback still goes ahead. */
function onPlayRejected(ownerId: string, error: unknown) {
  if (error instanceof DOMException && error.name === "AbortError") return;
  if (state.ownerId === ownerId) {
    upNext = [];
    setState({ failedId: ownerId, playingAll: false });
  }
}

/** Stop whatever is playing (e.g. before recording). */
export function stopPlayback() {
  upNext = [];
  audio?.pause();
  setState({ ownerId: null, playing: false, currentMs: 0, playingAll: false });
}
