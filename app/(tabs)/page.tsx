import { LargeTitle } from "@/components/LargeTitle";
import { TodayLabel } from "@/components/TodayLabel";
import { TopBar } from "@/components/TopBar";
import { FriendsRow } from "@/components/home/FriendsRow";
import { TodayPanel } from "@/components/home/TodayPanel";
import { StreakPill } from "@/components/streak/StreakPill";
import { requireProfile } from "@/lib/auth";

export default async function HomePage() {
  const profile = await requireProfile();
  const firstName = profile.display_name.split(/\s+/)[0] ?? profile.display_name;

  return (
    <>
      <TopBar title="Home" titleOnScroll />
      <LargeTitle eyebrow={<TodayLabel />} trailing={<StreakPill />}>
        Hi, {firstName}
      </LargeTitle>
      <div className="pb-lg">
        <FriendsRow />
      </div>
      <div className="pb-xl">
        <TodayPanel />
      </div>
    </>
  );
}
