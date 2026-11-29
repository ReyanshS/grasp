"use client";

import { useFriends } from "@/hooks/useFriends";
import { FriendsRow } from "@/components/home/FriendsRow";
import { EveryoneFeed } from "@/components/home/EveryoneFeed";
import { TodayPanel } from "@/components/home/TodayPanel";

/** Home below the title: friends, today's prompt, then the Everyone feed (scrolls forever). */
export function HomeBody() {
  const friends = useFriends();
  return (
    <>
      <div className="pb-lg">
        <FriendsRow state={friends} />
      </div>
      <div className="pb-xxl">
        <TodayPanel />
      </div>
      <EveryoneFeed />
    </>
  );
}
