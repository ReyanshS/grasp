// Checks that Groq Whisper keeps a learner's grammar mistakes (the debate judge depends on it).
// Uses the same settings as lib/ai/transcribe.ts. Keep STYLE_PROMPT and the thresholds in sync.
//
//   node --env-file=.env.local scripts/test-transcribe.mjs path/to/clip.webm [more clips...]
//
// Record a clip with known mistakes (e.g. "Yesterday I go to the store and he don't have no apple"),
// once in Chrome (.webm) and once in Safari (.mp4), and check they survive in the output.

import { readFileSync } from "node:fs";
import { basename, extname } from "node:path";

const STYLE_PROMPT =
  "Um, so I think apple is more better than banana, because, uh, it have more vitamin and you can " +
  "eat it everywhere. Banana is, um... too soft, and my friend he don't like it.";

const key = process.env.GROQ_API_KEY;
if (!key) {
  console.error("Missing GROQ_API_KEY. Run with: node --env-file=.env.local scripts/test-transcribe.mjs <file>");
  process.exit(1);
}
const files = process.argv.slice(2);
if (files.length === 0) {
  console.error("Pass one or more audio files (.webm, .mp4, .m4a).");
  process.exit(1);
}

for (const file of files) {
  const ext = extname(file).toLowerCase();
  const type = ext === ".webm" ? "audio/webm" : "audio/mp4";
  const form = new FormData();
  form.append("file", new File([readFileSync(file)], `turn${ext || ".mp4"}`, { type }));
  form.append("model", "whisper-large-v3");
  form.append("language", "en");
  form.append("temperature", "0");
  form.append("response_format", "verbose_json");
  form.append("prompt", STYLE_PROMPT);

  const res = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}` },
    body: form,
  });
  console.log(`\n== ${basename(file)} (${res.status})`);
  const body = await res.json();
  if (!res.ok) {
    console.log(body);
    continue;
  }
  for (const s of body.segments ?? []) {
    const silence = s.no_speech_prob > 0.6 && s.avg_logprob < -1;
    const unclear = s.avg_logprob < -1 || s.compression_ratio > 2.4 || s.no_speech_prob > 0.6;
    const tag = silence ? "DROPPED" : unclear ? "UNCLEAR" : "clear  ";
    console.log(`${tag} ${s.text.trim()}`);
  }
}
