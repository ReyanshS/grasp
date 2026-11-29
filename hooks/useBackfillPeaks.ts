"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { measurePeaks } from "@/lib/peaks";

type Missing = { id: string; src: string | null };

/** Clips that couldn't be decoded this session: don't download them again on every visit. */
const failedThisSession = new Set<string>();
/** Waveforms measured this session (also saved to the server), so remounts don't re-measure. */
const measured = new Map<string, number[]>();

/**
 * Waveforms for my recordings saved before waveforms existed. Measures them on this device one at
 * a time (no burst of downloads), saves each one so it's ready next time, and returns what it has:
 * id -> peaks, or "failed" if the file couldn't be decoded (show the placeholder).
 */
export function useBackfillPeaks(missing: readonly Missing[]): ReadonlyMap<string, number[] | "failed"> {
  const [results, setResults] = useState<ReadonlyMap<string, number[] | "failed">>(() => {
    const initial = new Map<string, number[] | "failed">();
    for (const { id } of missing) {
      const known = measured.get(id);
      if (known) initial.set(id, known);
      else if (failedThisSession.has(id)) initial.set(id, "failed");
    }
    return initial;
  });

  // Clips with a URL. A string key keeps the effect stable while results come in.
  const withSrc = missing.filter((m) => m.src);
  const key = withSrc.map((m) => m.id).join(",");

  useEffect(() => {
    const queue = withSrc.filter((m) => !measured.has(m.id) && !failedThisSession.has(m.id));
    if (queue.length === 0) return;
    const controller = new AbortController();
    void (async () => {
      const supabase = createClient();
      for (const { id, src } of queue) {
        if (controller.signal.aborted || !src) return;
        let result: number[] | "failed";
        try {
          result = await measurePeaks(src, controller.signal);
          measured.set(id, result);
          // Saved for next time. If saving fails, it's measured again on a later visit.
          void supabase.rpc("fill_recording_peaks", { p_id: id, p_peaks: result }).then(() => undefined);
        } catch {
          if (controller.signal.aborted) return;
          failedThisSession.add(id);
          result = "failed";
        }
        setResults((current) => new Map(current).set(id, result));
      }
    })();
    return () => controller.abort();
    // `withSrc` is described by `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Include anything measured (or failed) this session for ids added after the first render.
  const merged = new Map(results);
  for (const { id } of missing) {
    if (merged.has(id)) continue;
    const known = measured.get(id);
    if (known) merged.set(id, known);
    else if (failedThisSession.has(id)) merged.set(id, "failed");
  }
  return merged;
}
