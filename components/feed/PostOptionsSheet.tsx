"use client";

import { useState } from "react";
import { Ban, ChevronRight, Flag } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { blockAuthor, REPORT_REASONS, reportPost, type Post, type ReportReason } from "@/lib/feed";
import { firstName } from "@/lib/friends";
import { ShareSettings } from "@/components/record/ShareSettings";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { showToast } from "@/components/ui/Toast";

type Step = "menu" | "report" | "confirm-report" | "confirm-block";

type PostOptionsSheetProps = {
  post: Post | null;
  onClose: () => void;
  /** The post should leave this list (reported, or its author blocked). */
  onRemoved: (post: Post, blocked: boolean) => void;
  /** My own post's sharing changed. */
  onShareChanged: (post: Post, change: Pick<Post, "sharedPublic" | "groupIds" | "groupNames">) => void;
};

const ROW =
  "flex min-h-touch-min w-full items-center gap-md rounded-sm py-md text-left text-title-sm text-ink active:opacity-70 focus-visible:-outline-offset-2";

/** Others' posts: Report (fixed reasons, then confirm) or Block (confirm). My posts: who can hear it. */
export function PostOptionsSheet({ post, onClose, onRemoved, onShareChanged }: PostOptionsSheetProps) {
  const [step, setStep] = useState<Step>("menu");
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function close() {
    setStep("menu");
    setReason(null);
    setBusy(false);
    setError(null);
    onClose();
  }

  async function run(action: () => Promise<void>, done: () => void) {
    setBusy(true);
    setError(null);
    try {
      await action();
      done();
      close();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
      setBusy(false);
    }
  }

  const name = post ? firstName(post.displayName) : "";
  const reasonLabel = REPORT_REASONS.find((r) => r.value === reason)?.label ?? "";

  const title = !post
    ? ""
    : post.isMine
      ? "Who can hear this"
      : step === "report"
        ? "Why are you reporting this?"
        : step === "confirm-report"
          ? "Report this post?"
          : step === "confirm-block"
            ? `Block ${name}?`
            : `${post.displayName}'s post`;

  return (
    <BottomSheet open={post !== null} onClose={close} title={title}>
      {post?.isMine ? (
        <ShareSettings
          key={post.id}
          recordingId={post.id}
          initial={{ isPublic: post.sharedPublic, groupIds: post.groupIds }}
          hidden={post.isHidden}
          onSaved={(value, groupNames) =>
            onShareChanged(post, { sharedPublic: value.isPublic, groupIds: value.groupIds, groupNames })
          }
        />
      ) : post && step === "menu" ? (
        <ul className="divide-y divide-hairline-soft">
          <li>
            <button type="button" className={ROW} onClick={() => setStep("report")}>
              <Flag aria-hidden size={22} strokeWidth={1.75} />
              <span className="flex-1">Report post</span>
              <ChevronRight aria-hidden size={22} strokeWidth={1.75} className="text-muted" />
            </button>
          </li>
          <li>
            <button type="button" className={`${ROW} text-error dark:text-ink`} onClick={() => setStep("confirm-block")}>
              <Ban aria-hidden size={22} strokeWidth={1.75} />
              <span className="flex-1">Block {name}</span>
            </button>
          </li>
        </ul>
      ) : post && step === "report" ? (
        <ul className="divide-y divide-hairline-soft">
          {REPORT_REASONS.map((r) => (
            <li key={r.value}>
              <button
                type="button"
                className={ROW}
                onClick={() => {
                  setReason(r.value);
                  setStep("confirm-report");
                }}
              >
                <span className="flex-1">{r.label}</span>
                <ChevronRight aria-hidden size={22} strokeWidth={1.75} className="text-muted" />
              </button>
            </li>
          ))}
        </ul>
      ) : post && step === "confirm-report" && reason ? (
        <>
          <p className="text-body-md text-body">
            Reason: {reasonLabel}. You won&apos;t see this post again. {name} isn&apos;t told who reported it.
          </p>
          {error && (
            <div className="mt-md">
              <ErrorBanner>{error}</ErrorBanner>
            </div>
          )}
          <div className="mt-lg flex flex-col gap-sm">
            <Button variant="secondary" onClick={() => setStep("report")}>
              Back
            </Button>
            <Button
              variant="destructive"
              pending={busy}
              onClick={() =>
                void run(
                  () => reportPost(createClient(), post.id, reason),
                  () => {
                    showToast("Thanks. We hid this post for you.");
                    onRemoved(post, false);
                  },
                )
              }
            >
              Report post
            </Button>
          </div>
        </>
      ) : post && step === "confirm-block" ? (
        <>
          <p className="text-body-md text-body">
            You won&apos;t see each other&apos;s posts or profiles, and you can&apos;t add each other as friends. If you&apos;re
            friends, that ends too. {name} isn&apos;t told. You can unblock in Profile settings.
          </p>
          {error && (
            <div className="mt-md">
              <ErrorBanner>{error}</ErrorBanner>
            </div>
          )}
          <div className="mt-lg flex flex-col gap-sm">
            <Button variant="secondary" onClick={() => setStep("menu")}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              pending={busy}
              onClick={() =>
                void run(
                  () => blockAuthor(createClient(), post.id),
                  () => {
                    showToast(`${name} is blocked.`);
                    onRemoved(post, true);
                  },
                )
              }
            >
              Block {name}
            </Button>
          </div>
        </>
      ) : null}
    </BottomSheet>
  );
}
