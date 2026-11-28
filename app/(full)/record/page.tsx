import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { RecordScreen } from "@/components/record/RecordScreen";

export const metadata: Metadata = { title: "Record · Grasp" };

/** Full-screen record view (no tab bar). Opened from the record button on Home. */
export default async function RecordPage({ searchParams }: { searchParams: Promise<{ prompt?: string }> }) {
  const profile = await requireProfile();
  const promptId = Number((await searchParams).prompt);
  if (!Number.isInteger(promptId) || promptId <= 0) redirect("/");

  const supabase = await createClient();
  const { data: prompt } = await supabase.from("prompts").select("id, text").eq("id", promptId).maybeSingle();
  if (!prompt) redirect("/");

  return <RecordScreen userId={profile.id} prompt={prompt} />;
}
