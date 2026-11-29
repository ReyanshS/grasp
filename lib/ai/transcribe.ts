import "server-only";
import { GroqError, TRANSCRIBE_MODEL, groqPost } from "@/lib/ai/groq";

/**
 * Speech-to-text for one debate turn, tuned to keep the student's mistakes.
 *
 * Whisper leans toward clean, grammatical text: it can drop "um"s and quietly "fix" small errors
 * ("he don't" -> "he doesn't"), which would hide exactly what the grammar tips are for. It has no
 * verbatim switch, so this lowers the risk instead of removing it:
 *   1. STYLE_PROMPT: Whisper copies the style of its prompt. Written the way learners speak
 *      (fillers, errors kept), it nudges the transcript to keep them too. Max 224 tokens.
 *   2. temperature 0, English only, the full (more literal) model.
 *   3. Per-segment confidence from verbose_json: unsure parts are marked "unclear" so the judge gives
 *      no grammar tips on them, and likely-silence segments (Whisper's own thresholds) are dropped.
 */
const STYLE_PROMPT =
  "Um, so I think apple is more better than banana, because, uh, it have more vitamin and you can " +
  "eat it everywhere. Banana is, um... too soft, and my friend he don't like it.";

// Whisper's own decoding thresholds.
const LOW_CONFIDENCE_LOGPROB = -1.0;
const REPETITIVE_COMPRESSION_RATIO = 2.4;
const NO_SPEECH_PROB = 0.6;

export type TranscriptSegment = { text: string; unclear: boolean };
export type Transcript = { segments: TranscriptSegment[] };

type RawSegment = { text: string; avg_logprob: number; no_speech_prob: number; compression_ratio: number };

function isRawSegment(value: unknown): value is RawSegment {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.text === "string" &&
    typeof v.avg_logprob === "number" &&
    typeof v.no_speech_prob === "number" &&
    typeof v.compression_ratio === "number"
  );
}

/** "audio/webm;codecs=opus" -> file name + type Groq recognises (it reads the extension). */
function fileFor(mimeType: string): { name: string; type: string } {
  const base = (mimeType.split(";")[0] ?? "").trim().toLowerCase();
  if (base === "audio/webm") return { name: "turn.webm", type: "audio/webm" };
  // Safari records audio/mp4 (AAC); Groq accepts both .mp4 and .m4a.
  return { name: "turn.mp4", type: "audio/mp4" };
}

export async function transcribeTurn(audio: Blob, mimeType: string): Promise<Transcript> {
  const { name, type } = fileFor(mimeType);
  const form = new FormData();
  form.append("file", new File([audio], name, { type }));
  form.append("model", TRANSCRIBE_MODEL);
  form.append("language", "en");
  form.append("temperature", "0");
  form.append("response_format", "verbose_json");
  form.append("prompt", STYLE_PROMPT);

  const body = await groqPost("/audio/transcriptions", form);
  if (typeof body !== "object" || body === null) {
    throw new GroqError("Groq transcription: unexpected response", 502, true);
  }
  const { text, segments } = body as { text?: unknown; segments?: unknown };

  if (!Array.isArray(segments)) {
    // No confidence data: keep the text, but don't trust it for grammar tips.
    return { segments: typeof text === "string" && text.trim() ? [{ text: text.trim(), unclear: true }] : [] };
  }

  const out: TranscriptSegment[] = [];
  for (const seg of segments) {
    if (!isRawSegment(seg)) continue;
    const words = seg.text.trim();
    if (!words) continue;
    // Whisper's rule for "this was silence": skip it (it sometimes invents words on silence).
    if (seg.no_speech_prob > NO_SPEECH_PROB && seg.avg_logprob < LOW_CONFIDENCE_LOGPROB) continue;
    const unclear =
      seg.avg_logprob < LOW_CONFIDENCE_LOGPROB ||
      seg.compression_ratio > REPETITIVE_COMPRESSION_RATIO ||
      seg.no_speech_prob > NO_SPEECH_PROB;
    out.push({ text: words, unclear });
  }
  return { segments: out };
}

/** The transcript as the judge sees it: unsure parts wrapped in [unclear: ...]. */
export function transcriptForJudge(transcript: Transcript): string {
  if (transcript.segments.length === 0) return "[nothing could be heard]";
  return transcript.segments.map((s) => (s.unclear ? `[unclear: ${s.text}]` : s.text)).join(" ");
}

/** Only the clearly heard words: grammar tips must quote from these. */
export function clearText(transcript: Transcript): string {
  return transcript.segments
    .filter((s) => !s.unclear)
    .map((s) => s.text)
    .join(" ");
}
