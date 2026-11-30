"use client";

import { useCallback, useEffect, useState } from "react";
import { getPushStatus, turnOffPush, turnOnPush, type PushStatus } from "@/lib/push/client";
import { createClient } from "@/lib/supabase/client";

export type PushState = {
  status: PushStatus;
  busy: boolean;
  error: boolean;
  /** Call straight from a tap (iPhones need a user gesture for the permission prompt). */
  turnOn: () => Promise<void>;
  turnOff: () => Promise<void>;
};

/** This device's notification setting for the signed-in student. */
export function usePushStatus(): PushState {
  const [status, setStatus] = useState<PushStatus>("loading");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getPushStatus(createClient())
      .then((s) => !cancelled && setStatus(s))
      .catch(() => !cancelled && setStatus("off"));
    return () => {
      cancelled = true;
    };
  }, []);

  const turnOn = useCallback(async () => {
    setBusy(true);
    setError(false);
    try {
      setStatus(await turnOnPush(createClient()));
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }, []);

  const turnOff = useCallback(async () => {
    setBusy(true);
    setError(false);
    try {
      await turnOffPush(createClient());
      setStatus("off");
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }, []);

  return { status, busy, error, turnOn, turnOff };
}
