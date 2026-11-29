"use client";

import Link from "next/link";
import { Ellipsis } from "lucide-react";
import { profileHref, visibilityLabel, type Post } from "@/lib/feed";
import { formatLocalDate } from "@/lib/format";
import { AudioPlayer } from "@/components/audio/AudioPlayer";
import { Avatar } from "@/components/ui/Avatar";
import { LevelBadge } from "@/components/ui/LevelBadge";

type FeedCardProps = {
  post: Post;
  onOptions: (post: Post) => void;
  /** On someone's profile the author is already on screen, so the header doesn't link. */
  linkAuthor?: boolean;
};

/** One shared recording: author, prompt, player. Flat, separated by hairline-soft dividers. */
export function FeedCard({ post, onOptions, linkAuthor = true }: FeedCardProps) {
  const date = formatLocalDate(post.localDate, { month: "short", day: "numeric" });
  const author = (
    <>
      <Avatar name={post.displayName} size="sm" />
      <span className="min-w-0">
        <span className="flex items-center gap-sm">
          <span className="truncate text-title-sm text-ink">
            {post.displayName}
            {post.isMine && <span className="text-muted"> · You</span>}
          </span>
          <LevelBadge level={post.level} />
        </span>
        <span className="block truncate text-caption-sm text-muted">
          {date}
          {post.isMine && ` · ${post.isHidden ? "Hidden after reports" : visibilityLabel(post.sharedPublic, post.groupNames)}`}
        </span>
      </span>
    </>
  );

  return (
    <li className="flex flex-col gap-sm py-md pr-xs pl-base">
      <div className="flex items-center gap-sm">
        {linkAuthor && !post.isMine ? (
          <Link href={profileHref(post.username)} className="flex min-h-touch-min min-w-0 flex-1 items-center gap-sm">
            {author}
          </Link>
        ) : (
          <div className="flex min-h-touch-min min-w-0 flex-1 items-center gap-sm">{author}</div>
        )}
        <button
          type="button"
          aria-label={post.isMine ? "Options for your post" : `Options for ${post.displayName}'s post`}
          aria-haspopup="dialog"
          onClick={() => onOptions(post)}
          className="flex size-touch-min shrink-0 items-center justify-center rounded-full text-ink active:bg-surface-soft"
        >
          <Ellipsis aria-hidden size={24} strokeWidth={1.75} />
        </button>
      </div>
      <p className="line-clamp-2 pr-md text-title-sm text-ink">{post.promptText}</p>
      <div className="pr-md">
        <AudioPlayer id={`post-${post.id}`} src={post.src} durationMs={post.durationMs} label={`${post.displayName}'s answer`} />
      </div>
    </li>
  );
}
