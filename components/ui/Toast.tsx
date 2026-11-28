"use client";

import { useEffect, useSyncExternalStore } from "react";

/** One short sentence, 3 seconds, 12px above the tab bar. Announced politely. */

type ToastState = { id: number; message: string } | null;

let current: ToastState = null;
let nextId = 1;
const listeners = new Set<() => void>();

export function showToast(message: string) {
  current = { id: nextId++, message };
  listeners.forEach((listener) => listener());
}

function dismiss(id: number) {
  if (current?.id !== id) return;
  current = null;
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const DURATION_MS = 3000;

export function Toaster() {
  const toast = useSyncExternalStore(subscribe, () => current, () => null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => dismiss(toast.id), DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 z-30 mx-auto w-full max-w-app px-base"
      style={{ bottom: "calc(var(--spacing-tab-bar) + env(safe-area-inset-bottom) + var(--spacing-md))" }}
    >
      {toast && (
        <p
          key={toast.id}
          className="rounded-sm bg-ink px-base py-md text-body-sm text-on-ink shadow-float dark:border-t dark:border-hairline dark:shadow-none"
        >
          {toast.message}
        </p>
      )}
    </div>
  );
}
