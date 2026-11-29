import type { Metadata } from "next";
import { requireProfile } from "@/lib/auth";
import { GroupScreen } from "@/components/groups/GroupScreen";

export const metadata: Metadata = { title: "Group · Grasp" };

export default async function GroupPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireProfile();
  const { slug } = await params;
  return <GroupScreen slug={slug} />;
}
