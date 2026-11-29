"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { firstName } from "@/lib/friends";
import { fetchAiJudge, fetchScene, respondToRoleplay, type Scene } from "@/lib/roleplay";
import { AiJudgeNote, aiLabel } from "@/components/roleplay/AiJudge";
import { createClient } from "@/lib/supabase/client";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { Skeleton } from "@/components/ui/Skeleton";
import { showToast } from "@/components/ui/Toast";

export type InviteToAnswer = {
  roleplayId: string;
  sceneId: number;
  sceneTitle: string;
  partnerName: string;
  /** Pass it when it's already loaded (turn screen); otherwise the sheet loads it. */
  scene?: Scene;
};

type InviteResponseSheetProps = {
  invite: InviteToAnswer | null;
  onClose: () => void;
  /** Called after declining (the invite is gone). Accepting opens the turn screen. */
  onDeclined?: () => void;
};

/** The invited friend (role B) accepts or declines. Declining is confirmed first and never shown to the inviter. */
export function InviteResponseSheet({ invite, onClose, onDeclined }: InviteResponseSheetProps) {
  return (
    <BottomSheet open={invite !== null} onClose={onClose} title={invite?.sceneTitle ?? "Invite"}>
      {invite && <Body key={invite.roleplayId} invite={invite} onDeclined={onDeclined} onClose={onClose} />}
    </BottomSheet>
  );
}

function Body({ invite, onDeclined, onClose }: { invite: InviteToAnswer; onDeclined?: () => void; onClose: () => void }) {
  const router = useRouter();
  const [scene, setScene] = useState<Scene | null>(invite.scene ?? null);
  const [loadError, setLoadError] = useState(false);
  const [confirmDecline, setConfirmDecline] = useState(false);
  const [pending, setPending] = useState<"accept" | "decline" | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Accepting a debate with the AI judge on is the friend's consent, so Accept waits until the
  // real setting has been read from the database and shown.
  const [aiJudge, setAiJudge] = useState<boolean | null>(null);
  const [aiJudgeError, setAiJudgeError] = useState(false);
  const [aiJudgeAttempt, setAiJudgeAttempt] = useState(0);
  const name = firstName(invite.partnerName);

  useEffect(() => {
    if (invite.scene) return;
    let cancelled = false;
    fetchScene(createClient(), invite.sceneId)
      .then((s) => !cancelled && setScene(s))
      .catch(() => !cancelled && setLoadError(true));
    return () => {
      cancelled = true;
    };
  }, [invite.scene, invite.sceneId]);

  useEffect(() => {
    let cancelled = false;
    fetchAiJudge(createClient(), invite.roleplayId)
      .then((on) => {
        if (cancelled) return;
        setAiJudge(on);
        setAiJudgeError(false);
      })
      .catch(() => !cancelled && setAiJudgeError(true));
    return () => {
      cancelled = true;
    };
  }, [invite.roleplayId, aiJudgeAttempt]);

  async function answer(accept: boolean) {
    setPending(accept ? "accept" : "decline");
    setError(null);
    try {
      await respondToRoleplay(createClient(), invite.roleplayId, accept);
    } catch {
      setPending(null);
      setError(
        accept
          ? "We couldn't accept the invite. It may have been cancelled, or you're offline."
          : "We couldn't decline the invite. Check your connection and try again.",
      );
      return;
    }
    if (accept) {
      router.push(`/roleplay/${invite.roleplayId}`);
      router.refresh();
    } else {
      showToast("Invite declined.");
      onClose();
      onDeclined?.();
    }
  }

  if (confirmDecline) {
    return (
      <div className="flex flex-col gap-lg">
        <p className="text-body-md text-body">
          Decline this invite? {name} won&apos;t be told. The invite just goes away.
        </p>
        {error && <ErrorBanner>{error}</ErrorBanner>}
        <div className="flex flex-col gap-sm">
          <Button variant="secondary" onClick={() => setConfirmDecline(false)}>
            Keep the invite
          </Button>
          <Button variant="destructive" pending={pending === "decline"} onClick={() => void answer(false)}>
            Decline
          </Button>
        </div>
      </div>
    );
  }

  const isDebate = scene?.kind === "debate";

  return (
    <div className="flex flex-col gap-lg">
      <p className="text-body-md text-body">
        {name} invited you to {isDebate ? "a debate" : "act out this scene"}.
      </p>
      {scene ? (
        <div className="flex flex-col gap-md">
          <div>
            <p className="text-micro-label uppercase text-muted">{isDebate ? "Your side" : "Your role"}</p>
            <p className="mt-xxs text-title-md text-ink">{scene.roleB}</p>
            <p className="mt-xxs text-body-md text-body">{scene.roleBBrief}</p>
          </div>
          <div>
            <p className="text-micro-label uppercase text-muted">Goal</p>
            <p className="mt-xxs text-body-md text-body">{scene.goal}</p>
          </div>
          <p className="text-body-sm text-muted">
            {isDebate ? `${name} is on ${scene.roleA}` : `${name} is the ${scene.roleA.toLowerCase()}`} and speaks first.{" "}
            {scene.turnsPerRole} turns each.
          </p>
        </div>
      ) : loadError ? (
        <ErrorBanner>We couldn&apos;t load the scene details. You can still answer the invite.</ErrorBanner>
      ) : (
        <div aria-busy="true" aria-label="Loading scene" className="flex flex-col gap-sm">
          <Skeleton className="h-md w-[80px]" />
          <Skeleton className="h-base w-[140px]" />
          <Skeleton className="h-[48px] w-full" />
        </div>
      )}
      {aiJudge && (
        <section aria-label={`${scene ? aiLabel(isDebate) : "AI"} is on`} className="flex flex-col gap-xs">
          <p className="text-micro-label uppercase text-muted">{scene ? aiLabel(isDebate) : "AI"} is on</p>
          <AiJudgeNote isDebate={scene ? isDebate : null} />
          <p className="text-body-sm text-muted">By accepting, you agree to this. If you don&apos;t want it, decline.</p>
        </section>
      )}
      {aiJudgeError && (
        <ErrorBanner
          action={
            <Button variant="tertiary" className="-ml-sm" onClick={() => setAiJudgeAttempt((n) => n + 1)}>
              Try again
            </Button>
          }
        >
          We couldn&apos;t load the invite details. Check your connection.
        </ErrorBanner>
      )}
      {error && <ErrorBanner>{error}</ErrorBanner>}
      <div className="flex flex-col gap-sm">
        <Button
          pending={pending === "accept"}
          disabled={pending !== null || aiJudge === null}
          onClick={() => void answer(true)}
        >
          Accept
        </Button>
        <Button variant="destructive" disabled={pending !== null} onClick={() => setConfirmDecline(true)}>
          Decline
        </Button>
      </div>
    </div>
  );
}
