"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, Ellipsis, Languages, Mic } from "lucide-react";
import { useFeed } from "@/hooks/useFeed";
import { useGroups } from "@/hooks/useGroups";
import { createClient } from "@/lib/supabase/client";
import { joinGroup, leaveGroup, memberLabel } from "@/lib/groups";
import { EmptyState } from "@/components/EmptyState";
import { TopBar } from "@/components/TopBar";
import { FeedList } from "@/components/feed/FeedList";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { Skeleton } from "@/components/ui/Skeleton";
import { showToast } from "@/components/ui/Toast";

/** One group: welcome line, Join / Leave, and the group's feed (members only). */
export function GroupScreen({ slug }: { slug: string }) {
  const groups = useGroups();
  const group = groups.groups?.find((g) => g.slug === slug) ?? null;
  const feed = useFeed(group?.isMember ? { kind: "group", groupId: group.id } : null);
  const [busy, setBusy] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [retrying, setRetrying] = useState(false);

  async function join() {
    if (!group) return;
    setBusy(true);
    try {
      await joinGroup(createClient(), slug);
      groups.update(slug, { isMember: true, memberCount: group.memberCount + 1 });
    } catch {
      showToast("Couldn't join. Check your connection.");
    } finally {
      setBusy(false);
    }
  }

  async function leave() {
    if (!group) return;
    setBusy(true);
    try {
      await leaveGroup(createClient(), slug);
      groups.update(slug, { isMember: false, memberCount: Math.max(0, group.memberCount - 1) });
      showToast(`You left ${group.name}.`);
      closeOptions();
    } catch {
      showToast("Couldn't leave. Check your connection.");
    } finally {
      setBusy(false);
    }
  }

  function closeOptions() {
    setOptionsOpen(false);
    setConfirmLeave(false);
  }

  async function retry() {
    setRetrying(true);
    await groups.reload();
    setRetrying(false);
  }

  const back = (
    <Link
      href="/groups"
      aria-label="Back to Groups"
      className="flex size-touch-min items-center justify-center rounded-full text-ink active:bg-surface-soft"
    >
      <ChevronLeft aria-hidden size={24} strokeWidth={1.75} />
    </Link>
  );

  return (
    <>
      <TopBar
        title={group?.name ?? "Group"}
        left={back}
        right={
          group?.isMember ? (
            <button
              type="button"
              aria-label="Group options"
              aria-haspopup="dialog"
              onClick={() => setOptionsOpen(true)}
              className="flex size-touch-min items-center justify-center rounded-full text-ink active:bg-surface-soft"
            >
              <Ellipsis aria-hidden size={24} strokeWidth={1.75} />
            </button>
          ) : undefined
        }
      />

      {groups.error && !groups.groups ? (
        <div className="px-base pt-lg">
          <ErrorBanner
            action={
              <Button variant="tertiary" className="-ml-sm" pending={retrying} onClick={() => void retry()}>
                Try again
              </Button>
            }
          >
            We couldn&apos;t load this group. Check your connection.
          </ErrorBanner>
        </div>
      ) : !groups.groups ? (
        <div aria-busy="true" aria-label="Loading group" className="px-base pt-sm">
          <Skeleton className="h-[120px] rounded-md" />
          <Skeleton className="mt-base h-base w-[30%]" />
        </div>
      ) : !group ? (
        <EmptyState
          icon={Languages}
          title="This group isn't available"
          body="It may have been removed. Pick another group."
          action={
            <Link
              href="/groups"
              className="inline-flex h-xxl w-full items-center justify-center rounded-sm bg-surface-strong px-lg text-button-md text-ink"
            >
              See groups
            </Link>
          }
        />
      ) : (
        <div className="pb-xl">
          <section className="px-base pt-sm">
            <div className="rounded-md bg-surface-soft p-[20px]">
              <p className="text-micro-label uppercase text-muted">Welcome</p>
              <p className="mt-xs text-body-md text-ink">{group.welcome}</p>
              <p className="mt-md text-caption-sm text-muted">{memberLabel(group.memberCount)}</p>
            </div>
          </section>

          {group.isMember ? (
            <div className="pt-base">
              <FeedList
                feed={feed}
                empty={
                  <EmptyState
                    icon={Mic}
                    title="Nothing shared here yet"
                    body={`When you save a recording, pick ${group.name} to share it here.`}
                    action={
                      <Link
                        href="/"
                        className="inline-flex h-xxl w-full items-center justify-center rounded-sm bg-surface-strong px-lg text-button-md text-ink"
                      >
                        Go to today&apos;s prompt
                      </Link>
                    }
                  />
                }
              />
            </div>
          ) : (
            <EmptyState
              icon={Languages}
              title="Join to hear this group"
              body="Members hear each other's answers and can share their own."
              action={
                <Button pending={busy} onClick={() => void join()}>
                  Join {group.name}
                </Button>
              }
            />
          )}
        </div>
      )}

      <BottomSheet open={optionsOpen} onClose={closeOptions} title={confirmLeave ? `Leave ${group?.name ?? ""}?` : (group?.name ?? "")}>
        {confirmLeave ? (
          <>
            <p className="text-body-md text-body">
              You won&apos;t hear this group or be able to share with it. Posts you already shared stay here. You can join
              again any time.
            </p>
            <div className="mt-lg flex flex-col gap-sm">
              <Button variant="secondary" onClick={closeOptions}>
                Stay
              </Button>
              <Button variant="destructive" pending={busy} onClick={() => void leave()}>
                Leave group
              </Button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-start">
            <Button variant="destructive" className="-ml-sm" onClick={() => setConfirmLeave(true)}>
              Leave group
            </Button>
          </div>
        )}
      </BottomSheet>
    </>
  );
}
