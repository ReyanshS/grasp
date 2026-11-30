"use client";

import Link from "next/link";
import { Users } from "lucide-react";
import { useFeed } from "@/hooks/useFeed";
import { EmptyState } from "@/components/EmptyState";
import { FeedList } from "@/components/feed/FeedList";

const FRIENDS = { kind: "friends" } as const;

/**
 * Home's feed: what my friends shared with Friends (plus my own shared posts). The database only
 * returns posts I'm allowed to hear (can_hear: friends only). Loads more as you scroll.
 */
export function FriendsFeed() {
  const feed = useFeed(FRIENDS);
  return (
    <section aria-labelledby="friends-feed-title" className="pb-xl">
      <div className="px-base pb-sm">
        <h2 id="friends-feed-title" className="text-title-md text-ink">
          From your friends
        </h2>
        <p className="mt-xxs text-body-sm text-muted">Hear how your friends answered.</p>
      </div>
      <div className="border-t border-hairline-soft">
        <FeedList
          feed={feed}
          empty={
            <EmptyState
              icon={Users}
              title="Your friends haven't shared yet"
              body="Add friends, and pick Friends when you save an answer so they can hear it."
              action={
                <Link
                  href="/friends?add=1"
                  className="inline-flex h-xxl w-full items-center justify-center rounded-sm bg-surface-strong px-lg text-button-md text-ink"
                >
                  Add a friend
                </Link>
              }
            />
          }
        />
      </div>
    </section>
  );
}
