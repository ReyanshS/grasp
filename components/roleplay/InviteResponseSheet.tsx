"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { firstName } from "@/lib/friends";
import { fetchScene, respondToRoleplay, type Scene } from "@/lib/roleplay";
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

  return (
    <div className="flex flex-col gap-lg">
      <p className="text-body-md text-body">{name} invited you to act out this scene.</p>
      {scene ? (
        <div className="flex flex-col gap-md">
          <div>
            <p className="text-micro-label uppercase text-muted">Your role</p>
            <p className="mt-xxs text-title-md text-ink">{scene.roleB}</p>
            <p className="mt-xxs text-body-md text-body">{scene.roleBBrief}</p>
          </div>
          <div>
            <p className="text-micro-label uppercase text-muted">Goal</p>
            <p className="mt-xxs text-body-md text-body">{scene.goal}</p>
          </div>
          <p className="text-body-sm text-muted">
            {name} is the {scene.roleA.toLowerCase()} and speaks first. {scene.turnsPerRole} turns each.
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
      {error && <ErrorBanner>{error}</ErrorBanner>}
      <div className="flex flex-col gap-sm">
        <Button pending={pending === "accept"} disabled={pending !== null} onClick={() => void answer(true)}>
          Accept
        </Button>
        <Button variant="destructive" disabled={pending !== null} onClick={() => setConfirmDecline(true)}>
          Decline
        </Button>
      </div>
    </div>
  );
}
