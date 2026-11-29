"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, Ellipsis, Mic, UserX } from "lucide-react";
import { useFeed } from "@/hooks/useFeed";
import { useLocalDate } from "@/hooks/useProfileStats";
import { createClient } from "@/lib/supabase/client";
import { blockUser, fetchPublicProfile, type PublicProfile } from "@/lib/feed";
import { firstName, removeFriendship, respondToRequest, sendFriendRequest } from "@/lib/friends";
import { EmptyState } from "@/components/EmptyState";
import { TopBar } from "@/components/TopBar";
import { FeedList } from "@/components/feed/FeedList";
import { StatGroup } from "@/components/profile/StatGroup";
import { Avatar } from "@/components/ui/Avatar";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { LevelBadge } from "@/components/ui/LevelBadge";
import { Skeleton } from "@/components/ui/Skeleton";
import { showToast } from "@/components/ui/Toast";

type Sheet = null | "block" | "remove";

/** Someone else's profile: name, level, streak, Add friend, Block, and the posts I may hear. */
export function PersonScreen({ username }: { username: string }) {
  const router = useRouter();
  const localDate = useLocalDate();
  // undefined = loading, null = not found / blocked either way (shown the same).
  const [profile, setProfile] = useState<PublicProfile | null | undefined>(undefined);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [sheetError, setSheetError] = useState<string | null>(null);
  const feed = useFeed(profile ? { kind: "person", username } : null);

  const reload = useCallback(async () => {
    if (!localDate) return;
    try {
      setProfile(await fetchPublicProfile(createClient(), username, localDate));
      setError(false);
    } catch {
      setError(true);
    }
  }, [username, localDate]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);

  function closeSheet() {
    setSheet(null);
    setSheetError(null);
    setBusy(false);
  }

  async function act(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
      await reload();
    } catch {
      showToast("That didn't work. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function confirmSheet(action: () => Promise<void>, after: () => void) {
    setBusy(true);
    setSheetError(null);
    try {
      await action();
      after();
      closeSheet();
    } catch {
      setSheetError("That didn't work. Check your connection and try again.");
      setBusy(false);
    }
  }

  const name = profile ? firstName(profile.displayName) : "";

  const back = (
    <button
      type="button"
      aria-label="Back"
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
      className="flex size-touch-min items-center justify-center rounded-full text-ink active:bg-surface-soft"
    >
      <ChevronLeft aria-hidden size={24} strokeWidth={1.75} />
    </button>
  );

  let action: React.ReactNode = null;
  if (profile) {
    const supabase = createClient();
    if (profile.relation === "none") {
      action = (
        <Button
          pending={busy}
          onClick={() =>
            void act(async () => {
              const result = await sendFriendRequest(supabase, profile.username);
              if (result === "too_many") showToast("You have a lot of requests waiting. Try again later.");
              else if (result === "accepted") showToast(`You and ${name} are friends now.`);
              else if (result === "sent") showToast("Friend request sent.");
            })
          }
        >
          Add friend
        </Button>
      );
    } else if (profile.relation === "sent") {
      action = (
        <Button variant="secondary" disabled aria-describedby="person-requested">
          Requested
        </Button>
      );
    } else if (profile.relation === "received" && profile.friendshipId) {
      const id = profile.friendshipId;
      action = (
        <Button pending={busy} onClick={() => void act(() => respondToRequest(supabase, id, true))}>
          Accept request
        </Button>
      );
    } else if (profile.relation === "friends") {
      action = (
        <Button variant="secondary" onClick={() => setSheet("remove")}>
          Friends
        </Button>
      );
    }
  }

  return (
    <>
      <TopBar
        title={profile?.displayName ?? ""}
        left={back}
        right={
          profile ? (
            <button
              type="button"
              aria-label={`Options for ${profile.displayName}`}
              aria-haspopup="dialog"
              onClick={() => setSheet("block")}
              className="flex size-touch-min items-center justify-center rounded-full text-ink active:bg-surface-soft"
            >
              <Ellipsis aria-hidden size={24} strokeWidth={1.75} />
            </button>
          ) : undefined
        }
      />

      {error && profile === undefined ? (
        <div className="px-base pt-lg">
          <ErrorBanner
            action={
              <Button variant="tertiary" className="-ml-sm" onClick={() => void reload()}>
                Try again
              </Button>
            }
          >
            We couldn&apos;t load this profile. Check your connection.
          </ErrorBanner>
        </div>
      ) : profile === undefined ? (
        <div aria-busy="true" aria-label="Loading profile">
          <div className="flex items-center gap-base px-base pt-sm">
            <Skeleton className="size-avatar-xl shrink-0 rounded-full" />
            <div className="flex flex-1 flex-col gap-sm">
              <Skeleton className="h-lg w-[60%]" />
              <Skeleton className="h-base w-[40%]" />
            </div>
          </div>
          <div className="px-base pt-lg">
            <Skeleton className="h-xxl" />
          </div>
        </div>
      ) : profile === null ? (
        <EmptyState
          icon={UserX}
          title="This profile isn't available"
          body="The username may have changed. You can find people again in Groups."
          action={
            <Link
              href="/groups"
              className="inline-flex h-xxl w-full items-center justify-center rounded-sm bg-surface-strong px-lg text-button-md text-ink"
            >
              Go to Groups
            </Link>
          }
        />
      ) : (
        <div className="pb-xl">
          <section className="flex items-center gap-base px-base pt-sm">
            <Avatar name={profile.displayName} size="xl" />
            <div className="min-w-0">
              <h1 className="truncate text-display-lg text-ink">{profile.displayName}</h1>
              <div className="mt-xxs flex items-center gap-sm">
                <p className="truncate text-body-sm text-muted">@{profile.username}</p>
                <LevelBadge level={profile.level} />
              </div>
            </div>
          </section>

          <div className="px-base pt-lg">
            {action}
            {profile.relation === "sent" && (
              <p id="person-requested" className="mt-sm text-center text-body-sm text-muted">
                Waiting for {name} to accept.
              </p>
            )}
          </div>

          <div className="pt-lg">
            <StatGroup
              stats={[
                { label: "Day streak", value: profile.streakDays },
                { label: "Shared", value: profile.sharedCount },
                { label: "Level", value: profile.level },
              ]}
            />
          </div>

          <h2 className="px-base pt-xl text-micro-label uppercase text-muted">Shared recordings</h2>
          <FeedList
            feed={feed}
            linkAuthor={false}
            onBlocked={() => router.replace("/groups")}
            empty={<EmptyState icon={Mic} title="No shared recordings yet" body={`When ${name} shares an answer you can hear, it shows up here.`} />}
          />
        </div>
      )}

      <BottomSheet
        open={sheet !== null}
        onClose={closeSheet}
        title={sheet === "remove" ? `Remove ${name}?` : `Block ${name}?`}
      >
        <p className="text-body-md text-body">
          {sheet === "remove"
            ? `You won't see each other in your friends lists. You can add ${name} again later.`
            : `You won't see each other's posts or profiles, and you can't add each other as friends. If you're friends, that ends too. ${name} isn't told. You can unblock in Profile settings.`}
        </p>
        {sheetError && (
          <div className="mt-md">
            <ErrorBanner>{sheetError}</ErrorBanner>
          </div>
        )}
        <div className="mt-lg flex flex-col gap-sm">
          <Button variant="secondary" onClick={closeSheet}>
            Cancel
          </Button>
          {profile && sheet === "remove" && profile.friendshipId && (
            <Button
              variant="destructive"
              pending={busy}
              onClick={() => {
                const id = profile.friendshipId;
                if (!id) return;
                void confirmSheet(
                  () => removeFriendship(createClient(), id),
                  () => {
                    showToast(`${name} was removed from your friends.`);
                    void reload();
                  },
                );
              }}
            >
              Remove friend
            </Button>
          )}
          {profile && sheet === "block" && (
            <Button
              variant="destructive"
              pending={busy}
              onClick={() =>
                void confirmSheet(
                  () => blockUser(createClient(), profile.username),
                  () => {
                    showToast(`${name} is blocked.`);
                    router.replace("/groups");
                  },
                )
              }
            >
              Block {name}
            </Button>
          )}
        </div>
      </BottomSheet>
    </>
  );
}
