import { Mic } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { LargeTitle } from "@/components/LargeTitle";
import { TopBar } from "@/components/TopBar";

// Placeholder. Name, streak, stats and the recordings grid come with the accounts feature.
export default function ProfilePage() {
  return (
    <>
      <TopBar title="Profile" titleOnScroll />
      <LargeTitle>Profile</LargeTitle>
      <EmptyState icon={Mic} title="No recordings yet" body="Answer today's prompt to make your first one." />
    </>
  );
}
