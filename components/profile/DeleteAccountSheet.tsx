"use client";

import { useState } from "react";
import { stopPlayback } from "@/lib/audio-manager";
import { removeUserItems } from "@/lib/upload-queue";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { TextInput } from "@/components/ui/TextInput";

const CONFIRM_WORD = "DELETE";

/** Clear this app's caches on the phone (prompt, stats, one-time notes). */
function clearLocalCaches() {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith("grasp:")) localStorage.removeItem(key);
    }
  } catch {
    // Storage blocked: nothing to clear.
  }
}

/** Confirm sheet for deleting the account. The student must type DELETE. */
export function DeleteAccountSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const matches = typed.trim() === CONFIRM_WORD;

  function close() {
    if (busy) return;
    setTyped("");
    setError(null);
    onClose();
  }

  async function remove() {
    if (!matches || busy) return;
    setBusy(true);
    setError(null);
    try {
      stopPlayback();
      const response = await fetch("/api/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: CONFIRM_WORD }),
      });
      const result = (await response.json().catch(() => null)) as { ok?: boolean; userId?: string } | null;
      if (!response.ok || !result?.ok) throw new Error();
      if (result.userId) await removeUserItems(result.userId).catch(() => undefined);
      clearLocalCaches();
      // A full page load (not router.push), so nothing from the deleted account stays in memory,
      // and replace() so Back can't return to the deleted account's screens.
      window.location.replace(`${window.location.origin}/signup`);
    } catch {
      setError("We couldn't delete your account. Check your connection and try again.");
      setBusy(false);
    }
  }

  return (
    <BottomSheet open={open} onClose={close} title="Delete your account?">
      <p className="text-body-md text-body">This deletes your Grasp account and everything in it:</p>
      <ul className="mt-sm list-disc pl-lg text-body-md text-body">
        <li>All your recordings, including ones you shared</li>
        <li>Your roleplay turns, and the roleplays you were in (your partners lose them too)</li>
        <li>Your friendships and friend requests</li>
        <li>Your group memberships</li>
        <li>Your reports and the people you blocked</li>
        <li>Your profile: name, username and level</li>
      </ul>
      <p className="mt-md text-body-md text-ink">This can&apos;t be undone.</p>

      <form
        className="mt-lg"
        onSubmit={(event) => {
          event.preventDefault();
          void remove();
        }}
      >
        <TextInput
          label={`Type ${CONFIRM_WORD} to confirm`}
          name="confirm"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="done"
        />
        {error && (
          <div className="mt-md">
            <ErrorBanner>{error}</ErrorBanner>
          </div>
        )}
        <div className="mt-lg flex flex-col gap-sm">
          <Button variant="secondary" disabled={busy} onClick={close}>
            Keep my account
          </Button>
          <Button type="submit" variant="destructive" pending={busy} disabled={!matches} aria-describedby="delete-account-why">
            Delete account
          </Button>
          {!matches && (
            <p id="delete-account-why" className="text-center text-body-sm text-muted">
              Type {CONFIRM_WORD} above to turn this on.
            </p>
          )}
        </div>
      </form>
    </BottomSheet>
  );
}
