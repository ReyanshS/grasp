"use client";

import { useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { firstName, lookupUsername, sendFriendRequest, type LookupResult } from "@/lib/friends";
import { USERNAME_PATTERN, USERNAME_RULE, normalizeUsername } from "@/lib/validation";
import { Avatar } from "@/components/ui/Avatar";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { TextInput } from "@/components/ui/TextInput";
import { showToast } from "@/components/ui/Toast";

type AddFriendSheetProps = {
  open: boolean;
  onClose: () => void;
  /** Called after a request is sent or accepted, to refresh the lists. */
  onChanged: () => void;
};

/** Find one exact username, check who it is, then send a request. */
export function AddFriendSheet({ open, onClose, onChanged }: AddFriendSheetProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LookupResult | null>(null);
  const [busy, setBusy] = useState(false);

  const username = normalizeUsername(value);

  function close() {
    setValue("");
    setError(null);
    setResult(null);
    setBusy(false);
    onClose();
  }

  async function find(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!USERNAME_PATTERN.test(username)) {
      setError(username ? USERNAME_RULE : "Type your friend's username.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const found = await lookupUsername(createClient(), username);
      if (found) setResult(found);
      else setError(`No one has the username @${username}. Check the spelling with your friend.`);
    } catch {
      setError("Couldn't search right now. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function send() {
    if (!result || busy) return;
    setBusy(true);
    setError(null);
    try {
      const outcome = await sendFriendRequest(createClient(), result.username);
      switch (outcome) {
        case "sent":
        case "already_sent":
          showToast(`Request sent to @${result.username}.`);
          break;
        case "accepted":
          showToast(`You and ${firstName(result.displayName)} are now friends.`);
          break;
        case "already_friends":
          showToast(`You're already friends with ${firstName(result.displayName)}.`);
          break;
        case "too_many":
          setError("You have 20 requests waiting. Wait for answers, or cancel some under Requests.");
          return;
        case "not_found":
        case "self":
          setError("Couldn't send that request. Check the username and try again.");
          return;
      }
      onChanged();
      close();
    } catch {
      setError("Couldn't send the request. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <BottomSheet open={open} onClose={close} title="Add a friend">
      <p className="text-body-sm text-muted">Ask your friend for their username. You need the exact one.</p>

      <form onSubmit={(event) => void find(event)} className="mt-base">
        <TextInput
          label="Username"
          prefix="@"
          name="username"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setResult(null);
            setError(null);
          }}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          maxLength={21}
          helper={error ? { tone: "error", text: error } : null}
        />

        {result ? (
          <div className="mt-base">
            <div className="flex items-center gap-md py-sm">
              {/* Not friends yet: initials only, never a photo. */}
              <Avatar name={result.displayName} size="md" />
              <div className="min-w-0">
                <p className="truncate text-title-md text-ink">{result.displayName}</p>
                <p className="truncate text-caption-sm text-muted">@{result.username}</p>
              </div>
            </div>
            <ResultAction result={result} busy={busy} onSend={() => void send()} />
          </div>
        ) : (
          <Button type="submit" pending={busy} className="mt-lg">
            Find
          </Button>
        )}
      </form>

      <Button variant="tertiary" className="mt-sm w-full" onClick={close}>
        Cancel
      </Button>
    </BottomSheet>
  );
}

function ResultAction({ result, busy, onSend }: { result: LookupResult; busy: boolean; onSend: () => void }) {
  const name = firstName(result.displayName);
  switch (result.relation) {
    case "none":
      return (
        <Button className="mt-base" pending={busy} onClick={onSend}>
          Send request
        </Button>
      );
    case "received":
      return (
        <>
          <p className="mt-xs text-body-sm text-muted">{name} already asked to be your friend.</p>
          <Button className="mt-base" pending={busy} onClick={onSend}>
            Accept request
          </Button>
        </>
      );
    case "sent":
      return <Note>Request sent. Waiting for {name} to accept.</Note>;
    case "friends":
      return <Note>You&apos;re already friends.</Note>;
    case "self":
      return <Note>That&apos;s your own username.</Note>;
  }
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-sm flex items-center gap-xs text-body-sm text-ink">
      <Check aria-hidden size={18} strokeWidth={1.75} className="shrink-0" />
      {children}
    </p>
  );
}
