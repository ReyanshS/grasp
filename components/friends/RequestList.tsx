"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { firstName, removeFriendship, respondToRequest, type Person } from "@/lib/friends";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { showToast } from "@/components/ui/Toast";
import { LIST_ROW } from "@/components/friends/listRow";

type RequestListProps = {
  incoming: Person[];
  outgoing: Person[];
  onChanged: () => void;
};

// Compact Accept: 36px tall, with the hit area padded to 44px.
const COMPACT = "relative h-[36px]! w-auto! px-md! before:absolute before:inset-x-0 before:-inset-y-xs";

/** Requests you received (Accept / Decline) and requests you sent (Cancel). Non-friends: initials only. */
export function RequestList({ incoming, outgoing, onChanged }: RequestListProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(person: Person, action: () => Promise<void>, done: string, failed: string) {
    if (busyId) return;
    setBusyId(person.friendshipId);
    setError(null);
    try {
      await action();
      showToast(done);
      onChanged();
    } catch {
      setError(failed);
    } finally {
      setBusyId(null);
    }
  }

  const supabase = createClient();

  return (
    <div className="flex flex-col gap-lg pt-base">
      {error && (
        <div className="px-base">
          <ErrorBanner>{error}</ErrorBanner>
        </div>
      )}

      {incoming.length > 0 && (
        <section aria-labelledby="received-heading">
          <h2 id="received-heading" className="px-base text-micro-label uppercase text-muted">
            Received
          </h2>
          <ul className="mt-xs">
            {incoming.map((person) => {
              const busy = busyId === person.friendshipId;
              return (
                <li key={person.friendshipId} className={LIST_ROW}>
                  <PersonInfo person={person} />
                  <div className="flex shrink-0 items-center gap-xs">
                    <Button
                      variant="secondary"
                      className={COMPACT}
                      pending={busy}
                      disabled={busyId !== null && !busy}
                      aria-label={`Accept ${person.displayName}`}
                      onClick={() =>
                        void run(
                          person,
                          () => respondToRequest(supabase, person.friendshipId, true),
                          `You and ${firstName(person.displayName)} are now friends.`,
                          "Couldn't accept the request. Check your connection and try again.",
                        )
                      }
                    >
                      Accept
                    </Button>
                    <Button
                      variant="tertiary"
                      className="-mr-sm"
                      disabled={busyId !== null}
                      aria-label={`Decline ${person.displayName}`}
                      onClick={() =>
                        void run(
                          person,
                          () => respondToRequest(supabase, person.friendshipId, false),
                          "Request declined.",
                          "Couldn't decline the request. Check your connection and try again.",
                        )
                      }
                    >
                      Decline
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {outgoing.length > 0 && (
        <section aria-labelledby="sent-heading">
          <h2 id="sent-heading" className="px-base text-micro-label uppercase text-muted">
            Sent
          </h2>
          <ul className="mt-xs">
            {outgoing.map((person) => (
              <li key={person.friendshipId} className={LIST_ROW}>
                <PersonInfo person={person} meta="Waiting for an answer" />
                <Button
                  variant="tertiary"
                  className="-mr-sm shrink-0"
                  pending={busyId === person.friendshipId}
                  disabled={busyId !== null && busyId !== person.friendshipId}
                  aria-label={`Cancel request to ${person.displayName}`}
                  onClick={() =>
                    void run(
                      person,
                      () => removeFriendship(supabase, person.friendshipId),
                      "Request canceled.",
                      "Couldn't cancel the request. Check your connection and try again.",
                    )
                  }
                >
                  Cancel
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function PersonInfo({ person, meta }: { person: Person; meta?: string }) {
  return (
    <>
      <Avatar name={person.displayName} size="md" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-title-md text-ink">{person.displayName}</p>
        <p className="truncate text-caption-sm text-muted">
          @{person.username}
          {meta && ` · ${meta}`}
        </p>
      </div>
    </>
  );
}
