import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { PersonScreen } from "@/components/people/PersonScreen";

export const metadata: Metadata = { title: "Profile · Grasp" };

/** Pushed screen: someone else's profile. My own username goes to my Profile tab. */
export default async function PersonPage({ params }: { params: Promise<{ username: string }> }) {
  const profile = await requireProfile();
  const username = decodeURIComponent((await params).username).toLowerCase();
  if (username === profile.username) redirect("/profile");
  return <PersonScreen username={username} />;
}
