import { Users } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { LargeTitle } from "@/components/LargeTitle";
import { TopBar } from "@/components/TopBar";

// Placeholder. Requests and add-by-username come with the friends feature.
export default function FriendsPage() {
  return (
    <>
      <TopBar title="Friends" titleOnScroll />
      <LargeTitle>Friends</LargeTitle>
      <EmptyState
        icon={Users}
        title="Practice is better with friends"
        body="Add a friend by their username to practice together."
      />
    </>
  );
}
