// Server only: the Groq key must never reach a browser bundle.
import "server-only";

/**
 * Groq's OpenAI-compatible API, called with plain fetch (no SDK).
 * Used only for debate judging, and only for debates where both students turned the AI judge on.
 * Model ids checked against console.groq.com/docs/models on 2026-11-29.
 */
const BASE_URL = "https://api.groq.com/openai/v1";

/** Speech-to-text. The full model, not the turbo one: it is the more literal of the two. */
export const TRANSCRIBE_MODEL = "whisper-large-v3";
/** Judge. Supports strict JSON-schema output, so its answer always has the right shape. */
export const JUDGE_MODEL = "openai/gpt-oss-120b";

const TIMEOUT_MS = 45_000;

/** A failed Groq call. `retryable` = worth trying again later (rate limit, outage, no network). */
export class GroqError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly retryable: boolean,
  ) {
    super(message);
    this.name = "GroqError";
  }
}

/** Missing key = the server isn't set up for AI judging (not the student's fault, not retryable). */
export class GroqNotConfiguredError extends Error {
  constructor() {
    super("Missing GROQ_API_KEY. Add it to .env.local (and Vercel's environment variables), then restart.");
    this.name = "GroqNotConfiguredError";
  }
}

function apiKey(): string {
  // No NEXT_PUBLIC_ prefix: Next.js never inlines it into client code.
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new GroqNotConfiguredError();
  return key;
}

/** POSTs to a Groq endpoint and returns the parsed JSON body (unvalidated: callers check its shape). */
export async function groqPost(path: string, body: FormData | Record<string, unknown>): Promise<unknown> {
  const isForm = body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey()}`,
        ...(isForm ? {} : { "Content-Type": "application/json" }),
      },
      body: isForm ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof GroqNotConfiguredError) throw error;
    // Offline, DNS failure or timeout.
    throw new GroqError(`Groq ${path}: ${error instanceof Error ? error.message : "network error"}`, 0, true);
  }

  if (!response.ok) {
    // The error body never contains the student's audio or words, only Groq's message.
    const detail = (await response.text().catch(() => "")).slice(0, 300);
    const retryable = response.status === 429 || response.status >= 500;
    throw new GroqError(`Groq ${path} ${response.status}: ${detail}`, response.status, retryable);
  }
  return response.json();
}
