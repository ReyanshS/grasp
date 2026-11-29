import type { Metadata } from "next";
import { requireProfile } from "@/lib/auth";
import { GroupsScreen } from "@/components/groups/GroupsScreen";

export const metadata: Metadata = { title: "Groups · Grasp" };

export default async function GroupsPage() {
  await requireProfile();
  return <GroupsScreen />;
}
