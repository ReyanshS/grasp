"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, Clock, Theater } from "lucide-react";
import { useRoleplay } from "@/hooks/useRoleplay";
import { usePendingTurns } from "@/hooks/usePendingTurns";
import { stopPlayback } from "@/lib/audio-manager";
import { firstName } from "@/lib/friends";
import { cancelRoleplayInvite, endRoleplay, isMyTurnIndex, type RoleplayDetail } from "@/lib/roleplay";
import { createClient } from "@/lib/supabase/client";
import type { QueuedTurnSummary } from "@/lib/upload-queue";
import { EmptyState } from "@/components/EmptyState";
import { TopBar } from "@/components/TopBar";
import { BriefCard } from "@/components/roleplay/BriefCard";
import { InviteResponseSheet, type InviteToAnswer } from "@/components/roleplay/InviteResponseSheet";
import { RecordComposer } from "@/components/roleplay/TurnComposer";
import { PendingTurnBubble, TurnBubble } from "@/components/roleplay/TurnBubble";
import { Avatar } from "@/components/ui/Avatar";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { Skeleton } from "@/components/ui/Skeleton";
import { showToast } from "@/components/ui/Toast";

type Sheet = "end" | "cancel" | "discard" | null;

export function TurnScreen({ initial }: { initial: RoleplayDetail }) {
  const router = useRouter();
  const { detail, error } = useRoleplay(initial);
  const [justSent, setJustSent] = useState<QueuedTurnSummary | null>(null);
  const pending = usePendingTurns(detail, justSent);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [answering, setAnswering] = useState<InviteToAnswer | null>(null);
  const [acting, setActing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const hasTake = useRef(false);
  const onTakeChange = useCallback((value: boolean) => {
    hasTake.current = value;
  }, []);

  // Bubbles that arrive after the screen opened fade in and rise.
  const [firstIds] = useState(() => new Set(initial.turns.map((t) => t.id)));
  const endRef = useRef<HTMLDivElement>(null);
  const bubbleCount = detail.turns.length + (pending?.length ?? 0);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    endRef.current?.scrollIntoView({ block: "end", behavior: reduce ? "auto" : "smooth" });
  }, [bubbleCount]);

  // When the scene ends (last turn, or either person taps End), go to the recap.
  // If the partner ended it, say so before leaving.
  useEffect(() => {
    if (detail.status !== "finished") return;
    if (detail.endedByPartner) showToast(`${firstName(detail.partner.displayName)} ended the scene.`);
    router.replace(`/roleplay/${detail.id}/recap`);
  }, [detail.status, detail.endedByPartner, detail.partner.displayName, detail.id, router]);

  const partner = firstName(detail.partner.displayName);
  const myTurn = detail.status === "active" && detail.currentTurnUser === detail.me.id;
  // null = still checking this phone for a turn that's waiting to send.
  const sendingTurn = pending === null ? null : pending.some((item) => !item.blocked);

  function leave() {
    if (hasTake.current) setSheet("discard");
    else router.push("/roleplay");
  }

  async function run(action: () => Promise<void>, onDone: () => void, failMessage: string) {
    setActing(true);
    setActionError(null);
    try {
      await action();
      onDone();
    } catch {
      setActionError(failMessage);
    } finally {
      setActing(false);
    }
  }

  const back = (
    <button
      type="button"
      onClick={leave}
      aria-label="Back to roleplays"
      className="flex size-touch-min items-center justify-center rounded-full text-ink active:bg-surface-soft"
    >
      <ChevronLeft aria-hidden size={24} strokeWidth={1.75} />
    </button>
  );

  // Declined or cancelled: never say which, or by whom.
  if (detail.status === "declined") {
    return (
      <div className="flex min-h-dvh flex-col">
        <TopBar title={detail.scene.title} left={back} />
        <EmptyState
          icon={Theater}
          title="This scene isn't available"
          body="The invite was closed. Pick another scene to practice."
          action={
            <Link
              href="/roleplay/new"
              className="inline-flex h-xxl w-full items-center justify-center rounded-sm bg-surface-strong px-lg text-button-md text-ink"
            >
              Pick a scene
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar
        title={`With ${partner}`}
        left={back}
        right={
          detail.status === "active" ? (
            <Button variant="destructive" className="mr-xs" onClick={() => setSheet("end")}>
              End
            </Button>
          ) : undefined
        }
      />

      <div className="flex flex-1 flex-col gap-lg px-base pt-sm pb-lg">
        <BriefCard detail={detail} defaultOpen={detail.turns.length < 2} />

        {error && (
          <ErrorBanner>We couldn&apos;t refresh this scene. New turns will show up when you&apos;re back online.</ErrorBanner>
        )}

        {bubbleCount === 0 && pending === null ? null : bubbleCount === 0 ? (
          <p className="py-lg text-center text-body-sm text-muted">
            {detail.status === "invited"
              ? "The scene starts when the invite is accepted."
              : detail.iAmA
                ? "You speak first. Say hello and start the scene."
                : `${partner} speaks first.`}
          </p>
        ) : (
          <ol aria-label="Turns" className="flex flex-col gap-md">
            {detail.turns.map((turn) => (
              <TurnBubble
                key={turn.id}
                id={turn.id}
                mine={isMyTurnIndex(detail, turn.turnIndex)}
                src={turn.src}
                durationMs={turn.durationMs}
                turnNumber={turn.turnIndex + 1}
                totalTurns={detail.totalTurns}
                partnerName={detail.partner.displayName}
                animate={!firstIds.has(turn.id)}
              />
            ))}
            {pending?.map((item) => (
              <PendingTurnBubble key={item.id} item={item} totalTurns={detail.totalTurns} partnerName={detail.partner.displayName} />
            ))}
          </ol>
        )}
        <div ref={endRef} />
      </div>

      {/* Composer, docked at the bottom. */}
      <div className="sticky bottom-0 z-10 border-t border-hairline bg-canvas px-base pt-md pb-[calc(var(--spacing-base)+env(safe-area-inset-bottom))]">
        {actionError && (
          <div className="mb-md">
            <ErrorBanner>{actionError}</ErrorBanner>
          </div>
        )}
        {detail.status === "invited" && !detail.iAmA ? (
          <div className="flex flex-col gap-md">
            <p className="flex items-center gap-sm text-body-md text-ink">
              <Avatar name={detail.partner.displayName} size="sm" />
              {partner} invited you to this scene.
            </p>
            <Button
              onClick={() =>
                setAnswering({
                  roleplayId: detail.id,
                  sceneId: detail.scene.id,
                  sceneTitle: detail.scene.title,
                  partnerName: detail.partner.displayName,
                  scene: detail.scene,
                })
              }
            >
              Answer invite
            </Button>
          </div>
        ) : detail.status === "invited" ? (
          <div className="flex items-center gap-sm">
            <Avatar name={detail.partner.displayName} size="sm" />
            <p className="min-w-0 flex-1 text-body-sm text-muted">Waiting for {partner} to accept</p>
            <Button variant="destructive" onClick={() => setSheet("cancel")}>
              Cancel invite
            </Button>
          </div>
        ) : myTurn && sendingTurn === null ? (
          // Not known yet whether a turn is already waiting on this phone: no record button yet.
          <div aria-busy="true" aria-label="Loading" className="flex min-h-touch-min items-center gap-sm">
            <Skeleton className="size-avatar-sm rounded-full" />
            <Skeleton className="h-[14px] w-[160px]" />
          </div>
        ) : myTurn && !sendingTurn ? (
          <RecordComposer detail={detail} onSent={setJustSent} onTakeChange={onTakeChange} />
        ) : myTurn ? (
          <p className="flex min-h-touch-min items-center gap-sm text-body-sm text-muted" role="status">
            <Clock aria-hidden size={22} strokeWidth={1.75} />
            Sending your turn…
          </p>
        ) : (
          <p className="flex min-h-touch-min items-center gap-sm text-body-sm text-muted">
            <Avatar name={detail.partner.displayName} size="sm" />
            Waiting for {partner} to answer
          </p>
        )}
      </div>

      <BottomSheet open={sheet === "end"} onClose={() => setSheet(null)} title="End this scene?">
        <p className="text-body-md text-body">You and {partner} can still listen to it in Finished.</p>
        <div className="mt-lg flex flex-col gap-sm">
          <Button variant="secondary" onClick={() => setSheet(null)}>
            Keep going
          </Button>
          <Button
            variant="destructive"
            pending={acting}
            onClick={() =>
              void run(
                () => endRoleplay(createClient(), detail.id),
                () => {
                  setSheet(null);
                  stopPlayback();
                  router.replace(`/roleplay/${detail.id}/recap`);
                },
                "We couldn't end the scene. Check your connection and try again.",
              )
            }
          >
            End scene
          </Button>
        </div>
      </BottomSheet>

      <BottomSheet open={sheet === "cancel"} onClose={() => setSheet(null)} title="Cancel this invite?">
        <p className="text-body-md text-body">{partner} won&apos;t be told. The invite just goes away.</p>
        <div className="mt-lg flex flex-col gap-sm">
          <Button variant="secondary" onClick={() => setSheet(null)}>
            Keep the invite
          </Button>
          <Button
            variant="destructive"
            pending={acting}
            onClick={() =>
              void run(
                () => cancelRoleplayInvite(createClient(), detail.id),
                () => {
                  setSheet(null);
                  showToast("Invite cancelled.");
                  router.replace("/roleplay");
                },
                "We couldn't cancel the invite. Check your connection and try again.",
              )
            }
          >
            Cancel invite
          </Button>
        </div>
      </BottomSheet>

      <BottomSheet open={sheet === "discard"} onClose={() => setSheet(null)} title="Discard this take?">
        <p className="text-body-md text-body">You haven&apos;t sent it yet.</p>
        <div className="mt-lg flex flex-col gap-sm">
          <Button variant="secondary" onClick={() => setSheet(null)}>
            Keep it
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              stopPlayback();
              router.push("/roleplay");
            }}
          >
            Discard
          </Button>
        </div>
      </BottomSheet>

      <InviteResponseSheet invite={answering} onClose={() => setAnswering(null)} onDeclined={() => router.replace("/roleplay")} />
    </div>
  );
}
