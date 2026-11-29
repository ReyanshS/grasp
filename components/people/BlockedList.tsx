"use client";

import { useCallback, useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { fetchBlocked, unblockUser, type BlockedPerson } from "@/lib/feed";
import { firstName } from "@/lib/friends";
import { EmptyState } from "@/components/EmptyState";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { Skeleton } from "@/components/ui/Skeleton";
import { showToast } from "@/components/ui/Toast";
import { LIST_ROW } from "@/components/friends/listRow";

/** People I've blocked, with Unblock. */
export function BlockedList() {
  const [people, setPeople] = useState<BlockedPerson[] | null>(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setPeople(await fetchBlocked(createClient()));
      setError(false);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);

  async function unblock(person: BlockedPerson) {
    setBusy(person.username);
    try {
      await unblockUser(createClient(), person.username);
      setPeople((list) => list?.filter((p) => p.username !== person.username) ?? list);
      showToast(`${firstName(person.displayName)} is unblocked.`);
    } catch {
      showToast("Couldn't unblock. Check your connection.");
    } finally {
      setBusy(null);
    }
  }

  if (error && !people) {
    return (
      <div className="px-base pt-lg">
        <ErrorBanner
          action={
            <Button variant="tertiary" className="-ml-sm" onClick={() => void reload()}>
              Try again
            </Button>
          }
        >
          We couldn&apos;t load blocked people. Check your connection.
        </ErrorBanner>
      </div>
    );
  }

  if (!people) {
    return (
      <ul aria-hidden className="pt-sm">
        {[0, 1].map((i) => (
          <li key={i} className="flex min-h-[64px] items-center gap-md px-base py-md">
            <Skeleton className="size-avatar-md shrink-0 rounded-full" />
            <Skeleton className="h-base w-[45%]" />
          </li>
        ))}
      </ul>
    );
  }

  if (people.length === 0) {
    return (
      <EmptyState
        icon={ShieldCheck}
        title="You haven't blocked anyone"
        body="If someone bothers you, open their post or profile and tap Block. They won't be told."
      />
    );
  }

  return (
    <>
      <ul>
        {people.map((person) => (
          <li key={person.username} className={LIST_ROW}>
            <Avatar name={person.displayName} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-title-md text-ink">{person.displayName}</p>
              <p className="truncate text-caption-sm text-muted">@{person.username}</p>
            </div>
            <Button
              variant="secondary"
              className="relative h-[36px]! w-auto! shrink-0 px-md! before:absolute before:inset-x-0 before:-inset-y-xs"
              pending={busy === person.username}
              onClick={() => void unblock(person)}
              aria-label={`Unblock ${person.displayName}`}
            >
              Unblock
            </Button>
          </li>
        ))}
      </ul>
      <p className="px-base pt-base text-body-sm text-muted">
        After you unblock someone, you can see each other&apos;s posts again. You&apos;re not friends again unless one of you
        adds the other.
      </p>
    </>
  );
}
