"use client";

import Link from "next/link";
import { AlertCircle, ChevronRight, UserPlus } from "lucide-react";
import type { FriendsState } from "@/hooks/useFriends";
import { profileHref } from "@/lib/feed";
import { firstName } from "@/lib/friends";
import { Avatar } from "@/components/ui/Avatar";
import { Skeleton } from "@/components/ui/Skeleton";

// Each item: a 64px circle (56px on small phones) above a first name, 72px wide.
const ITEM = "flex w-[72px] shrink-0 flex-col items-center gap-xs";
const CIRCLE = "size-avatar-lg max-[359px]:size-[56px]";

/** Home's horizontal friends row. A ring means that friend spoke today. */
export function FriendsRow({ state }: { state: FriendsState }) {
  const { overview, error, reload } = state;
  const failed = error && !overview;
  const friends = overview?.friends ?? [];
  const requests = overview?.incoming.length ?? 0;

  return (
    <section aria-labelledby="home-friends-title">
      <div className="flex items-center justify-between pr-xs pl-base">
        <h2 id="home-friends-title" className="text-micro-label uppercase text-muted">
          Friends
        </h2>
        {overview || failed ? (
          <Link
            href={requests > 0 ? "/friends?tab=requests" : "/friends"}
            className="flex min-h-touch-min items-center gap-xs px-sm text-button-sm text-ink active:text-muted"
          >
            {requests > 0 ? (requests === 1 ? "1 request" : `${requests} requests`) : "See all"}
            <ChevronRight aria-hidden size={22} strokeWidth={1.75} />
          </Link>
        ) : (
          // "See all" or "2 requests" isn't known yet.
          <span className="flex min-h-touch-min items-center px-sm">
            <Skeleton className="h-[14px] w-[72px]" />
          </span>
        )}
      </div>
      {/* Bleeds to the screen edges; py leaves room for the ring so it isn't clipped. */}
      {/* Insets on the inner list: end padding on a flex scroll container is dropped by Safari. */}
      <div className="scrollbar-none overflow-x-auto">
      <ul className="flex w-max gap-base px-base py-xs">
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

        {failed ? (
          // Kept compact so the prompt below stays the focus. Icon in Ember, words in ink.
          <li className="flex h-avatar-lg shrink-0 items-center gap-sm self-start max-[359px]:h-[56px]">
            <AlertCircle aria-hidden size={22} strokeWidth={1.75} className="shrink-0 text-error" />
            <p className="text-body-sm text-ink">Couldn&apos;t load friends.</p>
            <button
              type="button"
              onClick={() => void reload()}
              className="flex min-h-touch-min items-center px-sm text-button-sm text-ink active:text-muted"
            >
              Try again
            </button>
          </li>
        ) : !overview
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
                    href={profileHref(friend.username)}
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
      </div>
    </section>
  );
}
