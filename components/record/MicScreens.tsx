"use client";

import { Mic, MicOff, X } from "lucide-react";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";

type Platform = "ios" | "android" | "desktop";

function detectPlatform(): Platform {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  if (/Android/.test(ua)) return "android";
  return "desktop";
}

const noSubscribe = () => () => {};

/**
 * Full-screen view: X close top-left, content vertically centered, actions anchored at the bottom
 * above the safe area.
 */
function FullScreen({ onClose, actions, children }: { onClose: () => void; actions: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-1 flex-col pt-safe">
      <div className="flex h-top-bar shrink-0 items-center px-xs">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex size-touch-min items-center justify-center rounded-full text-ink active:bg-surface-soft"
        >
          <X aria-hidden size={24} strokeWidth={1.75} />
        </button>
      </div>
      <div className="flex flex-1 flex-col justify-center px-base py-xl">{children}</div>
      <div className="flex flex-col gap-sm px-base pt-xl pb-[calc(var(--spacing-lg)+env(safe-area-inset-bottom))]">
        {actions}
      </div>
    </div>
  );
}

function IconCircle({ icon: Icon }: { icon: typeof Mic }) {
  return (
    <span className="flex size-avatar-lg items-center justify-center rounded-full bg-surface-soft">
      <Icon aria-hidden size={24} strokeWidth={1.75} className="text-ink" />
    </span>
  );
}

/** Shown before the browser's own permission prompt, so it's never a surprise. */
export function MicExplainer({ onAllow, onNotNow, pending }: { onAllow: () => void; onNotNow: () => void; pending: boolean }) {
  return (
    <FullScreen
      onClose={onNotNow}
      actions={
        <>
          <Button onClick={onAllow} pending={pending}>
            Allow microphone
          </Button>
          <Button variant="outline" onClick={onNotNow}>
            Not now
          </Button>
        </>
      }
    >
      <IconCircle icon={Mic} />
      <h1 className="mt-lg text-display-lg text-ink">Grasp needs your microphone</h1>
      <p className="mt-sm text-body-md text-body">
        So you can record your answers. Only you and friends you choose can hear them.
      </p>
    </FullScreen>
  );
}

const STEPS: Record<Platform, { title: string; steps: string[] }> = {
  ios: {
    title: "On iPhone (Safari)",
    steps: [
      "Tap the aA button on the left of the address bar.",
      "Tap Website Settings.",
      "Tap Microphone and choose Allow.",
      "Come back here and tap Check again.",
    ],
  },
  android: {
    title: "On Android (Chrome)",
    steps: [
      "Tap the icon on the left of the address bar.",
      "Tap Permissions.",
      "Turn on Microphone.",
      "Come back here and tap Check again.",
    ],
  },
  desktop: {
    title: "On a computer",
    steps: [
      "Click the icon on the left of the address bar.",
      "Find Microphone and choose Allow.",
      "Reload the page if your browser asks.",
      "Tap Check again.",
    ],
  },
};

/** The mic is blocked: plain steps to fix it for this device. */
export function MicDenied({ onCheckAgain, onClose, pending }: { onCheckAgain: () => void; onClose: () => void; pending: boolean }) {
  const platform = useSyncExternalStore(noSubscribe, detectPlatform, () => "desktop" as Platform);
  const { title, steps } = STEPS[platform];
  return (
    <FullScreen
      onClose={onClose}
      actions={
        <>
          <Button onClick={onCheckAgain} pending={pending}>
            Check again
          </Button>
          <Button variant="tertiary" onClick={onClose}>
            Not now
          </Button>
        </>
      }
    >
      <IconCircle icon={MicOff} />
      <h1 className="mt-lg text-display-lg text-ink">Your microphone is blocked</h1>
      <p className="mt-sm text-body-md text-body">Grasp can&apos;t hear you yet. Here&apos;s how to turn it on.</p>
      <p className="mt-lg text-micro-label uppercase text-muted">{title}</p>
      <ol className="mt-sm flex flex-col gap-sm">
        {steps.map((step, i) => (
          <li key={step} className="flex gap-md text-body-md text-ink">
            <span className="flex size-lg shrink-0 items-center justify-center rounded-full bg-surface-strong text-caption tabular-nums">
              {i + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </FullScreen>
  );
}

/** No mic, or the page isn't secure (http on a phone). */
export function MicUnavailable({ onClose }: { onClose: () => void }) {
  const insecure = useSyncExternalStore(noSubscribe, () => !window.isSecureContext, () => false);
  return (
    <FullScreen
      onClose={onClose}
      actions={
        <Button variant="secondary" onClick={onClose}>
          Back to Home
        </Button>
      }
    >
      <IconCircle icon={MicOff} />
      <h1 className="mt-lg text-display-lg text-ink">Recording isn&apos;t available here</h1>
      <p className="mt-sm text-body-md text-body">
        {insecure
          ? "This page isn't secure, so the browser blocks the microphone. Open Grasp from its https:// address."
          : "We couldn't find a microphone on this device. Check that one is connected and not used by another app."}
      </p>
    </FullScreen>
  );
}
