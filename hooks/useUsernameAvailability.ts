"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { USERNAME_PATTERN } from "@/lib/validation";

export type Availability = "idle" | "invalid" | "checking" | "available" | "taken" | "error";

const DEBOUNCE_MS = 400;

type Result = { username: string; status: "available" | "taken" | "error" };

/**
 * Live check for a normalized username. Exact match only (no prefix search),
 * so it can't be used to browse other students. The database's unique rule is the final word.
 */
export function useUsernameAvailability(username: string): Availability {
  const [result, setResult] = useState<Result | null>(null);
  const valid = USERNAME_PATTERN.test(username);

  useEffect(() => {
    if (!valid) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const { data, error } = await createClient()
        .from("profiles")
        .select("id")
        .eq("username", username)
        .maybeSingle();
      if (cancelled) return;
      setResult({ username, status: error ? "error" : data ? "taken" : "available" });
    }, DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [username, valid]);

  if (username.length === 0) return "idle";
  if (!valid) return "invalid";
  // A result for an older value means a newer check is still running.
  if (!result || result.username !== username) return "checking";
  return result.status;
}
