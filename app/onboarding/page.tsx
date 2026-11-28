import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getMyProfile, getUserId } from "@/lib/auth";
import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";

export const metadata: Metadata = { title: "Make your profile · Grasp" };

export default async function OnboardingPage() {
  if (!(await getUserId())) redirect("/login");
  if (await getMyProfile()) redirect("/");
  return <OnboardingFlow />;
}
