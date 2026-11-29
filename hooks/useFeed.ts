"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { FEED_PAGE_SIZE, fetchFeed, type FeedScope, type Post } from "@/lib/feed";

export type FeedState = {
  /** null while the first page loads (or it failed with nothing loaded). */
  posts: Post[] | null;
  error: boolean;
  hasMore: boolean;
  loadingMore: boolean;
  loadMore: () => Promise<void>;
  reload: () => Promise<void>;
  /** Drop posts locally (after report / block) without refetching. */
  remove: (predicate: (post: Post) => boolean) => void;
  replace: (id: string, change: Partial<Post>) => void;
};

function scopeKey(scope: FeedScope | null): string {
  if (!scope) return "";
  if (scope.kind === "group") return `group:${scope.groupId}`;
  if (scope.kind === "person") return `person:${scope.username}`;
  return "everyone";
}

function scopeFromKey(key: string): FeedScope | null {
  if (!key) return null;
  if (key === "everyone") return { kind: "everyone" };
  const [kind, ...rest] = key.split(":");
  const value = rest.join(":");
  if (kind === "group") return { kind: "group", groupId: Number(value) };
  return { kind: "person", username: value };
}

/** Pass null to wait (e.g. until the group is joined). */
export function useFeed(scope: FeedScope | null): FeedState {
  const key = scopeKey(scope);

  const [posts, setPosts] = useState<Post[] | null>(null);
  const [error, setError] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const reload = useCallback(async () => {
    const current = scopeFromKey(key);
    if (!current) return;
    try {
      const page = await fetchFeed(createClient(), current);
      setPosts(page);
      setHasMore(page.length === FEED_PAGE_SIZE);
      setError(false);
    } catch {
      setError(true);
    }
  }, [key]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPosts(null);
    void reload();
  }, [reload]);

  const loadMore = useCallback(async () => {
    const current = scopeFromKey(key);
    const last = posts?.[posts.length - 1];
    if (!current || !last || loadingMore) return;
    setLoadingMore(true);
    try {
      const page = await fetchFeed(createClient(), current, last.createdAt);
      setPosts((existing) => {
        const seen = new Set(existing?.map((p) => p.id));
        return [...(existing ?? []), ...page.filter((p) => !seen.has(p.id))];
      });
      setHasMore(page.length === FEED_PAGE_SIZE);
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoadingMore(false);
    }
  }, [key, posts, loadingMore]);

  const remove = useCallback((predicate: (post: Post) => boolean) => {
    setPosts((existing) => existing?.filter((p) => !predicate(p)) ?? existing);
  }, []);

  const replace = useCallback((id: string, change: Partial<Post>) => {
    setPosts((existing) => existing?.map((p) => (p.id === id ? { ...p, ...change } : p)) ?? existing);
  }, []);

  return { posts, error, hasMore, loadingMore, loadMore, reload, remove, replace };
}
