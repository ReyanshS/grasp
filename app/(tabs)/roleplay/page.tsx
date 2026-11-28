import { Theater } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { LargeTitle } from "@/components/LargeTitle";
import { TopBar } from "@/components/TopBar";

// Placeholder. The inbox (Your turn / Waiting / Finished) comes with the roleplay feature.
export default function RoleplayPage() {
  return (
    <>
      <TopBar title="Roleplay" titleOnScroll />
      <LargeTitle>Roleplay</LargeTitle>
      <EmptyState
        icon={Theater}
        title="Nothing to answer right now"
        body="Pick a scene and invite a friend to act it out with you."
      />
    </>
  );
}
