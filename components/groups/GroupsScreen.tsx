"use client";

import { useState } from "react";
import { Languages } from "lucide-react";
import { useGroups } from "@/hooks/useGroups";
import { EmptyState } from "@/components/EmptyState";
import { LargeTitle } from "@/components/LargeTitle";
import { TopBar } from "@/components/TopBar";
import { GroupRow } from "@/components/groups/GroupRow";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { Skeleton } from "@/components/ui/Skeleton";

/** Groups tab: the language groups. (The Everyone feed lives on Home.) */
export function GroupsScreen() {
  const groups = useGroups();
  const [retrying, setRetrying] = useState(false);

  async function retryGroups() {
    setRetrying(true);
    await groups.reload();
    setRetrying(false);
  }

  return (
    <>
      <TopBar title="Groups" titleOnScroll />
      <LargeTitle>Groups</LargeTitle>

      <div className="pb-xl">
        {groups.error && !groups.groups ? (
          <div className="px-base pt-base">
            <ErrorBanner
              action={
                <Button variant="tertiary" className="-ml-sm" pending={retrying} onClick={() => void retryGroups()}>
                  Try again
                </Button>
              }
            >
              We couldn&apos;t load groups. Check your connection.
            </ErrorBanner>
          </div>
        ) : !groups.groups ? (
          <ul aria-hidden className="pt-sm">
            {[0, 1].map((i) => (
              <li key={i} className="flex min-h-[64px] items-center gap-md px-base py-md">
                <Skeleton className="size-avatar-md shrink-0 rounded-full" />
                <div className="flex flex-1 flex-col gap-xs">
                  <Skeleton className="h-base w-[45%]" />
                  <Skeleton className="h-md w-[30%]" />
                </div>
              </li>
            ))}
          </ul>
        ) : groups.groups.length === 0 ? (
          <EmptyState icon={Languages} title="No groups yet" body="Language groups will show up here soon." />
        ) : (
          <>
            <ul>
              {groups.groups.map((group) => (
                <GroupRow
                  key={group.id}
                  group={group}
                  onJoined={() => groups.update(group.slug, { isMember: true, memberCount: group.memberCount + 1 })}
                />
              ))}
            </ul>
            <p className="px-base pt-base text-body-sm text-muted">
              Join a group to hear other students who speak your language practice English, and share your answers with them.
            </p>
          </>
        )}
      </div>
    </>
  );
}
