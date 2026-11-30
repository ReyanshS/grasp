"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUp } from "lucide-react";
import type { FeedState } from "@/hooks/useFeed";
import type { Post } from "@/lib/feed";
import { stopPlayback } from "@/lib/audio-manager";
import { FeedCard } from "@/components/feed/FeedCard";
import { PostOptionsSheet } from "@/components/feed/PostOptionsSheet";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { Skeleton } from "@/components/ui/Skeleton";

type FeedListProps = {
  feed: FeedState;
  /** Shown when the first page is empty. */
  empty: ReactNode;
  linkAuthor?: boolean;
  /** Called after someone is blocked from here (e.g. to leave their profile). */
  onBlocked?: (post: Post) => void;
};

/**
 * Loading, error, empty and paged states for any feed, plus the post options sheet.
 * The next page loads by itself as you near the bottom (infinite scroll). If that fails,
 * a "Try again" button takes over, so it never loops on a bad connection.
 */
export function FeedList({ feed, empty, linkAuthor = true, onBlocked }: FeedListProps) {
  const [selected, setSelected] = useState<Post | null>(null);
  const [retrying, setRetrying] = useState(false);
  const { posts, error, hasMore, loadingMore } = feed;
  const sentinel = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const loadMore = useRef(feed.loadMore);
  useEffect(() => {
    loadMore.current = feed.loadMore;
  }, [feed.loadMore]);

  const autoLoad = Boolean(posts?.length) && hasMore && !error;
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !autoLoad) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) void loadMore.current();
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [autoLoad, posts?.length]);

  async function retry() {
    setRetrying(true);
    await feed.reload();
    setRetrying(false);
  }

  if (!posts && error) {
    return (
      <div className="px-base pt-base">
        <ErrorBanner
          action={
            <Button variant="tertiary" className="-ml-sm" pending={retrying} onClick={() => void retry()}>
              Try again
            </Button>
          }
        >
          We couldn&apos;t load posts. Check your connection.
        </ErrorBanner>
      </div>
    );
  }

  if (!posts) return <FeedSkeleton />;
  if (posts.length === 0) return <>{empty}</>;

  return (
    <>
      <div ref={top} className="scroll-mt-xl" />
      {feed.newCount > 0 && (
        <div className="flex justify-center px-base py-sm">
          <button
            type="button"
            onClick={() => {
              feed.showNew();
              top.current?.scrollIntoView({ block: "start" });
            }}
            className="flex h-touch-min items-center"
          >
            <span className="flex h-[40px] items-center gap-sm rounded-full bg-ink px-base text-button-sm text-on-ink">
              <ArrowUp aria-hidden size={22} strokeWidth={1.75} />
              {feed.newCount === 1 ? "1 new post" : `${feed.newCount} new posts`}
            </span>
          </button>
        </div>
      )}
      <ul className="divide-y divide-hairline-soft">
        {posts.map((post) => (
          <FeedCard key={post.id} post={post} onOptions={setSelected} linkAuthor={linkAuthor} />
        ))}
      </ul>

      {hasMore && !error && (
        <div ref={sentinel} aria-hidden>
          {loadingMore && <FeedSkeleton rows={1} />}
        </div>
      )}
      {hasMore && error && (
        <div className="px-base pt-sm pb-lg">
          <ErrorBanner
            action={
              <Button variant="tertiary" className="-ml-sm" pending={loadingMore} onClick={() => void feed.loadMore()}>
                Try again
              </Button>
            }
          >
            We couldn&apos;t load more. Check your connection.
          </ErrorBanner>
        </div>
      )}
      {!hasMore && posts.length >= 5 && (
        <p className="px-base py-lg text-center text-caption-sm text-muted">You&apos;re all caught up.</p>
      )}

      <PostOptionsSheet
        post={selected}
        onClose={() => setSelected(null)}
        onRemoved={(post, blocked) => {
          stopPlayback();
          if (blocked) {
            feed.remove((p) => p.username === post.username);
            onBlocked?.(post);
          } else {
            feed.remove((p) => p.id === post.id);
          }
        }}
        onShareChanged={(post, change) => {
          feed.replace(post.id, change);
          setSelected((current) => (current?.id === post.id ? { ...current, ...change } : current));
        }}
      />
    </>
  );
}

export function FeedSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <ul aria-busy="true" aria-label="Loading posts">
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} aria-hidden className="flex flex-col gap-sm px-base py-md">
          <div className="flex items-center gap-sm py-xs">
            <Skeleton className="size-avatar-sm shrink-0 rounded-full" />
            <div className="flex flex-1 flex-col gap-xs">
              <Skeleton className="h-base w-[40%]" />
              <Skeleton className="h-md w-[25%]" />
            </div>
          </div>
          <Skeleton className="h-base w-[85%]" />
          <Skeleton className="h-[36px] w-full rounded-full" />
        </li>
      ))}
    </ul>
  );
}
