"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Circle, CircleCheck, Users } from "lucide-react";
import { useFriends } from "@/hooks/useFriends";
import { firstName } from "@/lib/friends";
import { inviteToRoleplay, type Scene } from "@/lib/roleplay";
import { createClient } from "@/lib/supabase/client";
import { EmptyState } from "@/components/EmptyState";
import { LIST_ROW } from "@/components/friends/listRow";
import { Avatar } from "@/components/ui/Avatar";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { Skeleton } from "@/components/ui/Skeleton";
import { showToast } from "@/components/ui/Toast";
import { AiJudgeChip, AiJudgeNote } from "@/components/roleplay/AiJudge";

type InviteSheetProps = {
  scene: Scene | null;
  onClose: () => void;
};

/** Pick a friend to act out a scene with. The inviter plays role A and speaks first. */
export function InviteSheet({ scene, onClose }: InviteSheetProps) {
  return (
    <BottomSheet open={scene !== null} onClose={onClose} title={scene?.title ?? "Invite a friend"}>
      {/* Keyed so the selection resets when another scene is picked. */}
      {scene && <InviteBody key={scene.id} scene={scene} />}
    </BottomSheet>
  );
}

function InviteBody({ scene }: { scene: Scene }) {
  const router = useRouter();
  const { overview, error: friendsError, reload } = useFriends();
  const [friendId, setFriendId] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  // Opt-in: off until the inviter turns it on.
  const [aiJudge, setAiJudge] = useState(false);
  const isDebate = scene.kind === "debate";

  const friends = overview?.friends ?? [];
  const chosen = friends.find((f) => f.userId === friendId) ?? null;

  async function send() {
    if (!chosen) return;
    setSending(true);
    setSendError(null);
    const result = await inviteToRoleplay(createClient(), scene.id, chosen.userId, aiJudge);
    if (!result.ok) {
      setSending(false);
      setSendError(
        result.reason === "too_many"
          ? "You have 10 invites waiting. Wait for friends to answer, or cancel one in Waiting."
          : "We couldn't send the invite. Check your connection and try again.",
      );
      return;
    }
    showToast(`Invite sent to ${firstName(chosen.displayName)}.`);
    router.push(`/roleplay/${result.id}`);
  }

  return (
    <div className="flex flex-col gap-lg">
      <div className="flex flex-col gap-md">
        <div>
          <p className="text-micro-label uppercase text-muted">{isDebate ? "Your side" : "Your role"}</p>
          <p className="mt-xxs text-title-md text-ink">{scene.roleA}</p>
          <p className="mt-xxs text-body-md text-body">{scene.roleABrief}</p>
        </div>
        <div>
          <p className="text-micro-label uppercase text-muted">{isDebate ? "Your friend's side" : "Your friend plays"}</p>
          <p className="mt-xxs text-title-md text-ink">{scene.roleB}</p>
        </div>
        <div>
          <p className="text-micro-label uppercase text-muted">Goal</p>
          <p className="mt-xxs text-body-md text-body">{scene.goal}</p>
        </div>
        <p className="text-body-sm text-muted">You speak first. {scene.turnsPerRole} turns each, up to 45 seconds a turn.</p>
      </div>

      <section aria-labelledby="invite-judge-label" className="flex flex-col gap-xs">
        <p id="invite-judge-label" className="text-micro-label uppercase text-muted">
          {isDebate ? "Judge" : "Feedback"}
        </p>
        <div>
          <AiJudgeChip isDebate={isDebate} on={aiJudge} onToggle={() => setAiJudge((on) => !on)} />
        </div>
        {aiJudge ? (
          <>
            <AiJudgeNote isDebate={isDebate} />
            <p className="text-body-sm text-muted">Your friend sees this before they accept.</p>
          </>
        ) : (
          <p className="text-body-sm text-muted">
            {isDebate
              ? "Turn it on to get a winner and grammar tips at the end."
              : "Turn it on to get feedback and grammar tips at the end."}
          </p>
        )}
      </section>

      <section aria-labelledby="invite-friends-label">
        <p id="invite-friends-label" className="text-micro-label uppercase text-muted">
          Invite a friend
        </p>
        {!overview && friendsError ? (
          <div className="mt-sm">
            <ErrorBanner
              action={
                <Button variant="tertiary" className="-ml-sm" onClick={() => void reload()}>
                  Try again
                </Button>
              }
            >
              We couldn&apos;t load your friends.
            </ErrorBanner>
          </div>
        ) : !overview ? (
          <ul aria-busy="true" aria-label="Loading friends" className="-mx-base mt-xs">
            {[0, 1, 2].map((i) => (
              <li key={i} className={LIST_ROW}>
                <Skeleton className="size-avatar-md rounded-full" />
                <Skeleton className="h-base w-[140px]" />
              </li>
            ))}
          </ul>
        ) : friends.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Add a friend first"
            body="Roleplays are with friends. Add someone by their username, then come back."
            action={
              <Link
                href="/friends?add=1"
                className="inline-flex h-xxl w-full items-center justify-center rounded-sm bg-surface-strong px-lg text-button-md text-ink"
              >
                Add by username
              </Link>
            }
          />
        ) : (
          <ul role="radiogroup" aria-labelledby="invite-friends-label" className="-mx-base mt-xs">
            {friends.map((friend) => {
              const selected = friend.userId === friendId;
              return (
                <li key={friend.userId} className={LIST_ROW}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setFriendId(friend.userId)}
                    className="absolute inset-0"
                    aria-label={`${friend.displayName}, @${friend.username}`}
                  />
                  <Avatar name={friend.displayName} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-title-md text-ink">{friend.displayName}</p>
                    <p className="truncate text-caption-sm text-muted">@{friend.username}</p>
                  </div>
                  <span aria-hidden className="-mr-sm flex size-touch-min items-center justify-center text-ink">
                    {selected ? <CircleCheck size={24} strokeWidth={1.75} /> : <Circle size={24} strokeWidth={1.75} className="text-border-strong" />}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {friends.length > 0 && (
        <div className="flex flex-col gap-sm">
          {sendError && <ErrorBanner>{sendError}</ErrorBanner>}
          <Button pending={sending} disabled={!chosen} onClick={() => void send()} aria-describedby="invite-why">
            {chosen ? `Send invite to ${firstName(chosen.displayName)}` : "Send invite"}
          </Button>
          {!chosen && (
            <p id="invite-why" className="text-center text-body-sm text-muted">
              Pick a friend first.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
