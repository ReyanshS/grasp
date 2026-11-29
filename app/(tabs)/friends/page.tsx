import type { Metadata } from "next";
import { Suspense } from "react";
import { requireProfile } from "@/lib/auth";
import { FriendsScreen } from "@/components/friends/FriendsScreen";

export const metadata: Metadata = { title: "Friends · Grasp" };

export default async function FriendsPage() {
  const profile = await requireProfile();
  return (
    // useSearchParams (for ?add=1) needs a Suspense boundary.
    <Suspense>
      <FriendsScreen myUsername={profile.username} />
    </Suspense>
  );
}
