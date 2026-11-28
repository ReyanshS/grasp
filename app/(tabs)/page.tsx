import { Mic } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { LargeTitle } from "@/components/LargeTitle";
import { TodayLabel } from "@/components/TodayLabel";
import { TopBar } from "@/components/TopBar";

// Placeholder. Today's prompt, the friends row, streak and record button come in the next features.
export default function HomePage() {
  return (
    <>
      <TopBar title="Home" titleOnScroll />
      <LargeTitle eyebrow={<TodayLabel />}>Hi there</LargeTitle>
      <EmptyState
        icon={Mic}
        title="Today's prompt goes here"
        body="Soon you'll answer a new question out loud every day."
      />
    </>
  );
}
