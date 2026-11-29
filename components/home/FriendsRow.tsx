"use client";

import Link from "next/link";
import { UserPlus } from "lucide-react";
import { useFriends } from "@/hooks/useFriends";
import { firstName } from "@/lib/friends";
import { Avatar } from "@/components/ui/Avatar";
import { Skeleton } from "@/components/ui/Skeleton";

// Each item: a 64px circle (56px on small phones) above a first name, 72px wide.
const ITEM = "flex w-[72px] shrink-0 flex-col items-center gap-xs";
const CIRCLE = "size-avatar-lg max-[359px]:size-[56px]";

/** Home's horizontal friends row. A ring means that friend spoke today. */
export function FriendsRow() {
  const { overview, error } = useFriends();

  // Home's main job is the prompt: if friends can't load, leave the row out quietly.
  if (error && !overview) return null;

  const friends = overview?.friends ?? [];

  return (
    <section aria-label="Friends">
      {/* Bleeds to the screen edges; py leaves room for the ring so it isn't clipped. */}
      <ul className="scrollbar-none flex gap-base overflow-x-auto px-base py-xs">
        <li className={ITEM}>
          <Link
            href="/friends?add=1"
            aria-label="Add a friend"
            className={`${CIRCLE} flex items-center justify-center rounded-full border border-dashed border-border-strong bg-surface-soft text-ink active:bg-surface-strong`}
          >
            <UserPlus aria-hidden size={24} strokeWidth={1.75} />
          </Link>
          <span aria-hidden className="w-full truncate text-center text-caption-sm text-muted">
            Add
          </span>
        </li>

        {!overview
          ? [0, 1, 2, 3].map((i) => (
              <li key={i} aria-hidden className={ITEM}>
                <Skeleton className={`${CIRCLE} rounded-full`} />
                <Skeleton className="h-[13px] w-[48px]" />
              </li>
            ))
          : friends.map((friend) => {
              const name = firstName(friend.displayName);
              return (
                <li key={friend.userId} className={ITEM}>
                  <Link
                    href="/friends"
                    aria-label={friend.spokeToday ? `${friend.displayName}, spoke today` : friend.displayName}
                    className="flex flex-col items-center gap-xs"
                  >
                    <Avatar name={friend.displayName} size="lg" spokeToday={friend.spokeToday} />
                    <span aria-hidden className="w-[72px] truncate text-center text-caption-sm text-ink">
                      {name}
                    </span>
                  </Link>
                </li>
              );
            })}

        {overview && friends.length === 0 && (
          <li className="flex h-avatar-lg w-[180px] shrink-0 items-center self-start max-[359px]:h-[56px]">
            <p className="text-body-sm text-muted">Add a friend to practice together.</p>
          </li>
        )}
      </ul>
    </section>
  );
}
