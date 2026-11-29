"use client";

import { Globe } from "lucide-react";
import { useFeed } from "@/hooks/useFeed";
import { EmptyState } from "@/components/EmptyState";
import { FeedList } from "@/components/feed/FeedList";

const EVERYONE = { kind: "everyone" } as const;

/** Home's public feed: what other students shared with Everyone. Loads more as you scroll. */
export function EveryoneFeed() {
  const feed = useFeed(EVERYONE);
  return (
    <section aria-labelledby="everyone-title" className="pb-xl">
      <div className="px-base pb-sm">
        <h2 id="everyone-title" className="text-title-md text-ink">
          From everyone
        </h2>
        <p className="mt-xxs text-body-sm text-muted">Hear how other students answered.</p>
      </div>
      <div className="border-t border-hairline-soft">
        <FeedList
          feed={feed}
          empty={
            <EmptyState
              icon={Globe}
              title="No one has shared yet"
              body="Answer today's prompt and pick Everyone to be the first."
            />
          }
        />
      </div>
    </section>
  );
}
