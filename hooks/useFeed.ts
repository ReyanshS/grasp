"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  /** Newer posts found since the list was loaded (shown as a "New posts" pill, never jumped in). */
  newCount: number;
  /** Puts the newer posts at the top. */
  showNew: () => void;
};

/** How often an open feed checks for new posts while the screen is visible. */
const CHECK_EVERY_MS = 30_000;

/** Fired on window when a push arrives while Grasp is open (components/push/LiveUpdates.tsx). */
export const PUSH_EVENT = "grasp:push";

function scopeKey(scope: FeedScope | null): string {
  if (!scope) return "";
  if (scope.kind === "group") return `group:${scope.groupId}`;
  if (scope.kind === "person") return `person:${scope.username}`;
  return "friends";
}

function scopeFromKey(key: string): FeedScope | null {
  if (!key) return null;
  if (key === "friends") return { kind: "friends" };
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
  /** The latest first page, kept only while it has posts newer than the list (see below). */
  const [fresh, setFresh] = useState<Post[] | null>(null);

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
    // A different feed: newer posts found for the old one don't apply.
    setFresh(null);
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

  // ---------- live: look for newer posts ----------
  const postsRef = useRef(posts);
  useEffect(() => {
    postsRef.current = posts;
  }, [posts]);

  useEffect(() => {
    const current = scopeFromKey(key);
    if (!current) return;
    let cancelled = false;

    const check = async () => {
      const shown = postsRef.current;
      if (!shown || document.visibilityState !== "visible") return;
      try {
        const page = await fetchFeed(createClient(), current);
        if (cancelled) return;
        const seen = new Set(shown.map((p) => p.id));
        const newest = shown[0]?.createdAt ?? "";
        const isNew = (p: Post) => !seen.has(p.id) && p.createdAt > newest;
        setFresh(page.some(isNew) ? page : null);
      } catch {
        // Offline or a hiccup: try again next time.
      }
    };

    const timer = setInterval(() => void check(), CHECK_EVERY_MS);
    const onVisible = () => document.visibilityState === "visible" && void check();
    const onSignal = () => void check();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onSignal);
    window.addEventListener(PUSH_EVENT, onSignal);
    return () => {
      cancelled = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onSignal);
      window.removeEventListener(PUSH_EVENT, onSignal);
    };
  }, [key]);

  const newCount = useMemo(() => {
    if (!fresh || !posts) return 0;
    const seen = new Set(posts.map((p) => p.id));
    const newest = posts[0]?.createdAt ?? "";
    return fresh.filter((p) => !seen.has(p.id) && p.createdAt > newest).length;
  }, [fresh, posts]);

  const showNew = useCallback(() => {
    if (!fresh) return;
    setPosts(fresh);
    setHasMore(fresh.length === FEED_PAGE_SIZE);
    setFresh(null);
  }, [fresh]);

  return { posts, error, hasMore, loadingMore, loadMore, reload, remove, replace, newCount, showNew };
}
