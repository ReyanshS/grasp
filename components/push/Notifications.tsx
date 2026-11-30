"use client";

import { useState } from "react";
import { Bell, BellOff, X } from "lucide-react";
import { usePushStatus, type PushState } from "@/hooks/usePushStatus";
import type { PushStatus } from "@/lib/push/client";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";

const CARD_DISMISSED_KEY = "grasp:notify-card-dismissed";

function readDismissed(): boolean {
  try {
    return localStorage.getItem(CARD_DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
}

function rememberDismissed() {
  try {
    localStorage.setItem(CARD_DISMISSED_KEY, "1");
  } catch {
    // Not critical: the card just shows again.
  }
}

/** What to tell the student when they can't simply turn it on. */
const HELP: Partial<Record<PushStatus, string>> = {
  "needs-install":
    "On iPhone, add Grasp to your Home Screen first: tap Share, then Add to Home Screen. Open Grasp from there and turn this on.",
  denied: "Notifications are blocked for Grasp. Allow them in your browser or phone settings, then come back.",
  unsupported: "This browser can't show notifications. Try Chrome, or Safari with Grasp on your Home Screen.",
};

function ErrorLine({ push }: { push: PushState }) {
  return push.error ? <ErrorBanner>We couldn&apos;t change notifications. Check your connection and try again.</ErrorBanner> : null;
}

/**
 * Roleplay inbox: a one-time card explaining why to turn notifications on.
 * Shows only while they're off (or need the Home Screen on iPhone), until turned on or dismissed.
 */
export function NotificationsCard() {
  const push = usePushStatus();
  const [dismissed, setDismissed] = useState(false);

  // Loading renders nothing on the server and the first client render, so reading storage is safe here.
  if (push.status !== "off" && push.status !== "needs-install") return null;
  if (dismissed || readDismissed()) return null;

  return (
    <section aria-labelledby="notify-card-title" className="mx-base mt-md flex flex-col gap-sm rounded-md bg-surface-soft p-base">
      <div className="flex items-start gap-md">
        <Bell aria-hidden size={24} strokeWidth={1.75} className="shrink-0 text-ink" />
        <div className="min-w-0 flex-1">
          <h2 id="notify-card-title" className="text-title-md text-ink">
            Know when it&apos;s your turn
          </h2>
          <p className="mt-xxs text-body-sm text-body">
            {push.status === "needs-install"
              ? HELP["needs-install"]
              : "Get a notification when a friend invites you, replies in a roleplay, or posts in your group."}
          </p>
        </div>
        <button
          type="button"
          aria-label="Not now"
          onClick={() => {
            rememberDismissed();
            setDismissed(true);
          }}
          className="-mt-sm -mr-sm flex size-touch-min shrink-0 items-center justify-center rounded-full text-muted active:bg-surface-strong"
        >
          <X aria-hidden size={22} strokeWidth={1.75} />
        </button>
      </div>
      {push.status === "off" && (
        <Button variant="secondary" pending={push.busy} onClick={() => void push.turnOn()}>
          Turn on notifications
        </Button>
      )}
      <ErrorLine push={push} />
    </section>
  );
}

/** Profile settings row: on/off for this device, with help when it can't be turned on. */
export function NotificationsSetting({ rowClassName }: { rowClassName: string }) {
  const push = usePushStatus();
  if (push.status === "not-configured") return null;

  const on = push.status === "on";
  const canToggle = push.status === "on" || push.status === "off";
  const Icon = on ? Bell : BellOff;
  const help = HELP[push.status];

  return (
    <div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-disabled={!canToggle || push.busy}
        onClick={() => {
          if (!canToggle || push.busy) return;
          void (on ? push.turnOff() : push.turnOn());
        }}
        className={rowClassName}
      >
        <Icon aria-hidden size={22} strokeWidth={1.75} />
        <span className="flex-1">Notifications</span>
        <span className="text-body-sm text-muted">
          {push.status === "loading" || push.busy ? "…" : on ? "On" : "Off"}
        </span>
      </button>
      {help && <p className="pb-md text-body-sm text-muted">{help}</p>}
      <ErrorLine push={push} />
    </div>
  );
}
