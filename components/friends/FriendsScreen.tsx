"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, UserCheck, UserPlus, Users } from "lucide-react";
import { useFriends } from "@/hooks/useFriends";
import { EmptyState } from "@/components/EmptyState";
import { TopBar } from "@/components/TopBar";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import { Skeleton } from "@/components/ui/Skeleton";
import { AddFriendSheet } from "@/components/friends/AddFriendSheet";
import { FriendList } from "@/components/friends/FriendList";
import { RequestList } from "@/components/friends/RequestList";

type Tab = "friends" | "requests";

/** Friends (pushed from Home): your friends, requests, and adding someone by exact username. */
export function FriendsScreen({ myUsername }: { myUsername: string }) {
  const { overview, error, reload } = useFriends();
  const searchParams = useSearchParams();
  // Home's requests row links to /friends?tab=requests.
  const [tab, setTab] = useState<Tab>(() => (searchParams.get("tab") === "requests" ? "requests" : "friends"));
  const [retrying, setRetrying] = useState(false);

  // Home's "Add" circle links to /friends?add=1, which opens the sheet straight away.
  const router = useRouter();
  const pathname = usePathname();
  const [addOpen, setAddOpen] = useState(() => searchParams.get("add") === "1");

  function closeAdd() {
    setAddOpen(false);
    if (searchParams.has("add")) router.replace(pathname, { scroll: false });
  }

  async function retry() {
    setRetrying(true);
    await reload();
    setRetrying(false);
  }

  const requestCount = overview ? overview.incoming.length : 0;
  const addButton = (
    <Button variant="primary" onClick={() => setAddOpen(true)}>
      Add by username
    </Button>
  );

  return (
    <>
      <TopBar
        title="Friends"
        left={
          <Link
            href="/"
            aria-label="Back to Home"
            className="flex size-touch-min items-center justify-center rounded-full text-ink active:bg-surface-soft"
          >
            <ChevronLeft aria-hidden size={24} strokeWidth={1.75} />
          </Link>
        }
        right={
          <button
            type="button"
            aria-label="Add a friend"
            onClick={() => setAddOpen(true)}
            className="flex size-touch-min items-center justify-center rounded-full text-ink active:bg-surface-soft"
          >
            <UserPlus aria-hidden size={24} strokeWidth={1.75} />
          </button>
        }
      />

      <SegmentedTabs
        idBase="friends"
        label="Friends and requests"
        value={tab}
        onChange={setTab}
        segments={[
          { value: "friends", label: "Friends" },
          { value: "requests", label: "Requests", count: requestCount },
        ]}
      />

      <div id={`friends-panel-${tab}`} role="tabpanel" aria-labelledby={`friends-tab-${tab}`}>
        {error && !overview ? (
          <div className="px-base pt-base">
            <ErrorBanner
              action={
                <Button variant="tertiary" className="-ml-sm" pending={retrying} onClick={() => void retry()}>
                  Try again
                </Button>
              }
            >
              We couldn&apos;t load your friends. Check your connection.
            </ErrorBanner>
          </div>
        ) : !overview ? (
          <RowsSkeleton />
        ) : tab === "friends" ? (
          overview.friends.length === 0 ? (
            <EmptyState
              icon={Users}
              title="Practice is better with friends"
              body={
                overview.incoming.length > 0
                  ? "Someone asked to be your friend. Check Requests, or add a friend by their username."
                  : "Add a friend by their username to practice together."
              }
              action={addButton}
            />
          ) : (
            <FriendList friends={overview.friends} onChanged={() => void reload()} />
          )
        ) : overview.incoming.length === 0 && overview.outgoing.length === 0 ? (
          <EmptyState
            icon={UserCheck}
            title="No requests right now"
            body={`When someone adds you, it shows up here. Friends can add you with @${myUsername}.`}
            action={addButton}
          />
        ) : (
          <RequestList incoming={overview.incoming} outgoing={overview.outgoing} onChanged={() => void reload()} />
        )}
      </div>

      <AddFriendSheet open={addOpen} onClose={closeAdd} onChanged={() => void reload()} />
    </>
  );
}

function RowsSkeleton() {
  return (
    <ul aria-hidden className="pt-sm">
      {[0, 1, 2].map((i) => (
        <li key={i} className="flex min-h-[64px] items-center gap-md px-base py-md">
          <Skeleton className="size-avatar-md shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-xs">
            <Skeleton className="h-base w-[45%]" />
            <Skeleton className="h-md w-[30%]" />
          </div>
        </li>
      ))}
    </ul>
  );
}
