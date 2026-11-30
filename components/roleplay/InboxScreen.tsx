"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronRight, CircleCheck, Clock, Theater, type LucideIcon } from "lucide-react";
import { useRoleplayInbox } from "@/hooks/useRoleplay";
import { firstName } from "@/lib/friends";
import { formatLocalDate, localDateString } from "@/lib/format";
import type { InboxItem } from "@/lib/roleplay";
import { EmptyState } from "@/components/EmptyState";
import { NotificationsCard } from "@/components/push/Notifications";
import { LIST_ROW } from "@/components/friends/listRow";
import { InviteResponseSheet, type InviteToAnswer } from "@/components/roleplay/InviteResponseSheet";
import { YourTurnTag } from "@/components/roleplay/YourTurnTag";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import { Skeleton } from "@/components/ui/Skeleton";

type Tab = "your-turn" | "waiting" | "finished";

function tabOf(item: InboxItem): Tab {
  if (item.status === "finished") return "finished";
  return item.needsMe ? "your-turn" : "waiting";
}

/** "Turn 3 of 8" counts the turn being answered now. */
function meta(item: InboxItem): string {
  const name = firstName(item.partnerName);
  if (item.status === "invited") return item.iAmA ? `Invite sent to ${name}` : `${name} invited you · ${item.topicName}`;
  if (item.status === "finished") {
    const date = formatLocalDate(localDateString(new Date(item.lastActivity)));
    if (item.endedByPartner) return `${name} ended it early · ${date}`;
    return `With ${name} · ${date} · ${item.turnsDone} ${item.turnsDone === 1 ? "turn" : "turns"}`;
  }
  const turn = `Turn ${Math.min(item.turnsDone + 1, item.totalTurns)} of ${item.totalTurns}`;
  return item.needsMe ? `${turn} · with ${name}` : `${name}'s turn · ${turn}`;
}

const SECONDARY_LINK =
  "inline-flex h-xxl w-full items-center justify-center rounded-sm bg-surface-strong px-lg text-button-md text-ink";

const EMPTY: Record<Tab, { icon: LucideIcon; title: string; body: string }> = {
  "your-turn": {
    icon: Theater,
    title: "Nothing to answer right now",
    body: "When a friend sends you a turn or an invite, it shows up here.",
  },
  waiting: { icon: Clock, title: "Nothing waiting", body: "Scenes where it's your friend's turn show up here." },
  finished: { icon: CircleCheck, title: "No finished scenes yet", body: "Finish a roleplay to listen back to it here." },
};

export function InboxScreen() {
  const { items, error, reload } = useRoleplayInbox();
  const [tab, setTab] = useState<Tab>("your-turn");
  const [answering, setAnswering] = useState<InviteToAnswer | null>(null);

  const byTab: Record<Tab, InboxItem[]> = { "your-turn": [], waiting: [], finished: [] };
  for (const item of items ?? []) byTab[tabOf(item)].push(item);
  const shown = byTab[tab];

  return (
    <>
      <NotificationsCard />
      <SegmentedTabs<Tab>
        idBase="inbox"
        label="Roleplays"
        value={tab}
        onChange={setTab}
        segments={[
          { value: "your-turn", label: "Your turn", count: byTab["your-turn"].length },
          { value: "waiting", label: "Waiting", count: byTab.waiting.length },
          { value: "finished", label: "Finished" },
        ]}
      />
      <div id={`inbox-panel-${tab}`} role="tabpanel" aria-labelledby={`inbox-tab-${tab}`}>
        {!items && error ? (
          <div className="px-base pt-lg">
            <ErrorBanner
              action={
                <Button variant="tertiary" className="-ml-sm" onClick={() => void reload()}>
                  Try again
                </Button>
              }
            >
              We couldn&apos;t load your roleplays.
            </ErrorBanner>
          </div>
        ) : !items ? (
          <ul aria-busy="true" aria-label="Loading roleplays">
            {[0, 1, 2].map((i) => (
              <li key={i} className={LIST_ROW}>
                <Skeleton className="size-avatar-md rounded-full" />
                <div className="flex flex-1 flex-col gap-xs">
                  <Skeleton className="h-base w-[60%]" />
                  <Skeleton className="h-md w-[40%]" />
                </div>
              </li>
            ))}
          </ul>
        ) : shown.length === 0 ? (
          <EmptyState
            icon={EMPTY[tab].icon}
            title={EMPTY[tab].title}
            body={EMPTY[tab].body}
            action={
              <Link href="/roleplay/new" className={SECONDARY_LINK}>
                Start a roleplay
              </Link>
            }
          />
        ) : (
          <ul>
            {shown.map((item) => (
              <InboxRow
                key={item.id}
                item={item}
                onAnswer={() =>
                  setAnswering({
                    roleplayId: item.id,
                    sceneId: item.sceneId,
                    sceneTitle: item.sceneTitle,
                    partnerName: item.partnerName,
                  })
                }
              />
            ))}
          </ul>
        )}
      </div>
      <InviteResponseSheet invite={answering} onClose={() => setAnswering(null)} onDeclined={() => void reload()} />
    </>
  );
}

function InboxRow({ item, onAnswer }: { item: InboxItem; onAnswer: () => void }) {
  const invitedMe = item.status === "invited" && !item.iAmA;
  const href = item.status === "finished" ? `/roleplay/${item.id}/recap` : `/roleplay/${item.id}`;
  const content = (
    <>
      <Avatar name={item.partnerName} size="md" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-title-md text-ink">{item.sceneTitle}</p>
        <p className="truncate text-caption-sm text-muted">{meta(item)}</p>
      </div>
      {item.needsMe ? (
        <YourTurnTag />
      ) : (
        <ChevronRight aria-hidden size={22} strokeWidth={1.75} className="shrink-0 text-muted" />
      )}
    </>
  );

  return (
    <li className={`${LIST_ROW} active:bg-surface-soft`}>
      {invitedMe ? (
        <button type="button" onClick={onAnswer} className="flex min-w-0 flex-1 items-center gap-md text-left">
          {content}
        </button>
      ) : (
        <Link href={href} className="flex min-w-0 flex-1 items-center gap-md">
          {content}
        </Link>
      )}
    </li>
  );
}
