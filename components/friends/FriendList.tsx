"use client";

import Link from "next/link";
import { useState } from "react";
import { Ellipsis } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { profileHref } from "@/lib/feed";
import { firstName, removeFriendship, type Person } from "@/lib/friends";
import { Avatar } from "@/components/ui/Avatar";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { showToast } from "@/components/ui/Toast";
import { LIST_ROW } from "@/components/friends/listRow";

type FriendListProps = {
  friends: Person[];
  onChanged: () => void;
};

export function FriendList({ friends, onChanged }: FriendListProps) {
  const [selected, setSelected] = useState<Person | null>(null);

  return (
    <>
      <ul>
        {friends.map((friend) => (
          <li key={friend.friendshipId} className={LIST_ROW}>
            <Link href={profileHref(friend.username)} className="flex min-w-0 flex-1 items-center gap-md">
              <Avatar name={friend.displayName} size="md" spokeToday={friend.spokeToday} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-title-md text-ink">{friend.displayName}</span>
                <span className="block truncate text-caption-sm text-muted">
                  @{friend.username}
                  {friend.spokeToday && " · Spoke today"}
                </span>
              </span>
            </Link>
            <button
              type="button"
              aria-label={`Options for ${friend.displayName}`}
              onClick={() => setSelected(friend)}
              className="-mr-sm flex size-touch-min shrink-0 items-center justify-center rounded-full text-ink active:bg-surface-soft"
            >
              <Ellipsis aria-hidden size={24} strokeWidth={1.75} />
            </button>
          </li>
        ))}
      </ul>

      <FriendSheet friend={selected} onClose={() => setSelected(null)} onChanged={onChanged} />
    </>
  );
}

function FriendSheet({ friend, onClose, onChanged }: { friend: Person | null; onClose: () => void; onChanged: () => void }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function close() {
    setConfirming(false);
    setBusy(false);
    setError(null);
    onClose();
  }

  async function remove() {
    if (!friend) return;
    setBusy(true);
    setError(null);
    try {
      await removeFriendship(createClient(), friend.friendshipId);
      showToast(`${firstName(friend.displayName)} was removed from your friends.`);
      onChanged();
      close();
    } catch {
      setError("Couldn't remove this friend. Check your connection and try again.");
      setBusy(false);
    }
  }

  const name = friend ? firstName(friend.displayName) : "";

  return (
    <BottomSheet open={friend !== null} onClose={close} title={confirming ? `Remove ${name}?` : (friend?.displayName ?? "")}>
      {confirming ? (
        <>
          <p className="text-body-md text-body">
            You won&apos;t see each other in your friends lists. You can add {name} again later.
          </p>
          {error && (
            <div className="mt-md">
              <ErrorBanner>{error}</ErrorBanner>
            </div>
          )}
          <div className="mt-lg flex flex-col gap-sm">
            <Button variant="secondary" onClick={close}>
              Keep friend
            </Button>
            <Button variant="destructive" pending={busy} onClick={() => void remove()}>
              Remove friend
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="text-body-sm text-muted">@{friend?.username}</p>
          <div className="mt-base flex flex-col items-start">
            <Button variant="destructive" className="-ml-sm" onClick={() => setConfirming(true)}>
              Remove friend
            </Button>
          </div>
        </>
      )}
    </BottomSheet>
  );
}
