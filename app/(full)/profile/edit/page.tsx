import type { Metadata } from "next";
import { requireProfile } from "@/lib/auth";
import { EditProfileForm } from "@/components/profile/EditProfileForm";

export const metadata: Metadata = { title: "Edit profile · Grasp" };

/** Full-screen view (no tab bar), opened from Settings on Profile. */
export default async function EditProfilePage() {
  const profile = await requireProfile();
  return <EditProfileForm profile={profile} />;
}
