import { LargeTitle } from "@/components/LargeTitle";
import { TodayLabel } from "@/components/TodayLabel";
import { TopBar } from "@/components/TopBar";
import { TodayPanel } from "@/components/home/TodayPanel";
import { requireProfile } from "@/lib/auth";

// Streak pill and the friends row arrive with the streaks and friends features.
export default async function HomePage() {
  const profile = await requireProfile();
  const firstName = profile.display_name.split(/\s+/)[0] ?? profile.display_name;

  return (
    <>
      <TopBar title="Home" titleOnScroll />
      <LargeTitle eyebrow={<TodayLabel />}>Hi, {firstName}</LargeTitle>
      <div className="pb-xl">
        <TodayPanel />
      </div>
    </>
  );
}
