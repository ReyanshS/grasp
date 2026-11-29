"use client";

import { useState } from "react";
import { stopPlayback } from "@/lib/audio-manager";
import { deleteMyRecording, notifyRecordingsChanged } from "@/lib/recordings";
import { createClient } from "@/lib/supabase/client";
import { removeFromQueue } from "@/lib/upload-queue";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";

/** What to delete: a saved recording, or one still waiting on this phone (never uploaded). */
export type DeletableRecording =
  | { kind: "saved"; id: string; storagePath: string; shared: boolean }
  | { kind: "queued"; id: string };

type DeleteRecordingConfirmProps = {
  recording: DeletableRecording;
  onCancel: () => void;
  onDeleted: (id: string) => void;
};

/** Confirm step inside a recording's bottom sheet. Deleting can't be undone. */
export function DeleteRecordingConfirm({ recording, onCancel, onDeleted }: DeleteRecordingConfirmProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    setBusy(true);
    setError(null);
    try {
      stopPlayback();
      if (recording.kind === "queued") {
        await removeFromQueue(recording.id);
        notifyRecordingsChanged();
      } else {
        await deleteMyRecording(createClient(), recording);
      }
      onDeleted(recording.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't delete the recording. Try again.");
      setBusy(false);
    }
  }

  return (
    <div>
      <p className="text-body-md text-body">
        {recording.kind === "queued"
          ? "It hasn't uploaded yet, so it's only on this phone. Deleting it removes it for good."
          : recording.shared
            ? "It will be removed from the feeds it's shared to, and no one will be able to hear it again."
            : "The recording and its audio will be removed for good."}{" "}
        This can&apos;t be undone.
      </p>
      {error && (
        <div className="mt-md">
          <ErrorBanner>{error}</ErrorBanner>
        </div>
      )}
      <div className="mt-lg flex flex-col gap-sm">
        <Button variant="secondary" disabled={busy} onClick={onCancel}>
          Keep it
        </Button>
        <Button variant="destructive" pending={busy} onClick={() => void remove()}>
          Delete recording
        </Button>
      </div>
    </div>
  );
}
