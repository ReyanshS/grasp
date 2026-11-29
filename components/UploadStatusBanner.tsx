"use client";

import { useState } from "react";
import { AlertCircle, CloudOff, UploadCloud } from "lucide-react";
import { retryUploads, useOnline, useQueuedItems } from "@/hooks/useUploadQueue";
import { isUploadable } from "@/lib/upload-queue";
import { Button } from "@/components/ui/Button";

/** Inline strip at the top of content for offline / waiting-to-upload states. */
export function UploadStatusBanner() {
  const online = useOnline();
  const items = useQueuedItems()?.filter(isUploadable);
  const [retrying, setRetrying] = useState(false);
  const waiting = items?.length ?? 0;
  const failed = items?.some((item) => item.attempts > 0) ?? false;

  if (online && waiting === 0) return null;

  const plural = waiting === 1 ? "recording" : "recordings";
  const Icon = !online ? CloudOff : failed ? AlertCircle : UploadCloud;
  const message = !online
    ? waiting > 0
      ? `You're offline. ${waiting} ${plural} saved on this phone will upload when you're back online.`
      : "You're offline. Recordings are saved on this phone and will upload later."
    : failed
      ? `${waiting} ${plural} didn't upload yet.`
      : `Uploading ${waiting} ${plural}…`;

  return (
    <div role="status" className="mx-base flex items-start gap-sm rounded-sm bg-surface-strong p-md text-body-sm text-ink">
      <Icon aria-hidden size={22} strokeWidth={1.75} className={`shrink-0 ${failed && online ? "text-error" : ""}`} />
      <div className="flex min-w-0 flex-1 flex-col items-start">
        <p>{message}</p>
        {online && failed && (
          <Button
            variant="tertiary"
            className="-ml-sm"
            pending={retrying}
            onClick={() => {
              setRetrying(true);
              void retryUploads().finally(() => setRetrying(false));
            }}
          >
            Tap to retry
          </Button>
        )}
      </div>
    </div>
  );
}
