"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { CircleStop, Pause, Play, Theater } from "lucide-react";
import { getPlayback, getServerPlayback, playAll, stopPlayback, subscribePlayback } from "@/lib/audio-manager";
import { usePendingTurns } from "@/hooks/usePendingTurns";
import { firstName } from "@/lib/friends";
import { acknowledgeEnd, isMyTurnIndex, type RoleplayDetail } from "@/lib/roleplay";
import { createClient } from "@/lib/supabase/client";
import { notifyEndingsChanged } from "@/components/roleplay/EndedNotice";
import { DebateResult } from "@/components/roleplay/DebateResult";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/EmptyState";
import { PendingTurnBubble, TurnBubble } from "@/components/roleplay/TurnBubble";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { LevelBadge } from "@/components/ui/LevelBadge";

function Person({ name, role, you }: { name: string; role: string; you?: boolean }) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-sm">
      <Avatar name={name} size="md" />
      <div className="min-w-0">
        <p className="truncate text-title-md text-ink">{you ? "You" : name}</p>
        <p className="truncate text-caption-sm text-muted">{role}</p>
      </div>
    </div>
  );
}

/** Every turn in order, playable one by one or all together. */
export function RecapView({ detail }: { detail: RoleplayDetail }) {
  const playback = useSyncExternalStore(subscribePlayback, getPlayback, getServerPlayback);
  // Turns that never got sent (the scene ended first) stay visible here until deleted.
  const pending = usePendingTurns(detail);
  const clips = detail.turns.flatMap((t) => (t.src ? [{ id: t.id, src: t.src }] : []));

  // Seeing the recap counts as being told the partner ended it.
  useEffect(() => {
    if (!detail.endedByPartner) return;
    void acknowledgeEnd(createClient(), detail.id)
      .then(notifyEndingsChanged)
      .catch(() => undefined);
  }, [detail.endedByPartner, detail.id]);

  return (
    <div className="flex flex-col gap-lg px-base pt-sm pb-lg">
      {detail.endedByPartner && (
        <div role="status" className="flex items-start gap-sm rounded-sm bg-surface-strong p-md text-body-sm text-ink">
          <CircleStop aria-hidden size={22} strokeWidth={1.75} className="shrink-0" />
          <p>{firstName(detail.partner.displayName)} ended this scene early.</p>
        </div>
      )}
      <div>
        <p className="flex items-center gap-sm text-caption-sm text-muted">
          {detail.topicName}
          <LevelBadge level={detail.scene.level} />
        </p>
        <h1 className="mt-xs text-display-lg text-ink">{detail.scene.title}</h1>
        <p className="mt-xs text-body-sm text-muted">Goal: {detail.scene.goal}</p>
      </div>

      <div className="flex gap-md">
        <Person name={detail.me.displayName} role={detail.myRole} you />
        <Person name={detail.partner.displayName} role={detail.partnerRole} />
      </div>

      {detail.turns.length === 0 && pending === null ? (
        <Skeleton className="h-[64px] w-full rounded-md" />
      ) : detail.turns.length === 0 && pending?.length === 0 ? (
        <EmptyState icon={Theater} title="No turns were recorded" body="This scene ended before anyone spoke." />
      ) : (
        <>
          <Button
            variant="secondary"
            disabled={clips.length === 0}
            onClick={() => (playback.playingAll ? stopPlayback() : playAll(clips))}
          >
            {playback.playingAll ? (
              <Pause aria-hidden size={22} strokeWidth={1.75} />
            ) : (
              <Play aria-hidden size={22} strokeWidth={1.75} />
            )}
            {playback.playingAll ? "Stop" : "Play all"}
          </Button>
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
              />
            ))}
            {pending?.map((item) => (
              <PendingTurnBubble key={item.id} item={item} totalTurns={detail.totalTurns} partnerName={detail.partner.displayName} />
            ))}
          </ol>
        </>
      )}

      {detail.scene.kind === "debate" && detail.aiJudge && <DebateResult detail={detail} />}

      <Link
        href={`/roleplay/new?topic=${detail.scene.topicId}`}
        className="inline-flex h-xxl w-full items-center justify-center rounded-sm bg-accent px-lg text-button-md text-on-accent active:bg-accent-pressed"
      >
        Try another scene
      </Link>
    </div>
  );
}
