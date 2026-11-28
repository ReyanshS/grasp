"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getUserId } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { displayNameError, isEnglishLevel } from "@/lib/validation";

export type EditProfileState = {
  error?: string;
  fieldErrors?: { displayName?: string; level?: string };
};

/** Updates display name and level. The username is permanent: friends find you by it. */
export async function updateProfile(_prev: EditProfileState, formData: FormData): Promise<EditProfileState> {
  const userId = await getUserId();
  if (!userId) redirect("/login");

  const displayName = String(formData.get("displayName") ?? "").trim();
  const level = formData.get("level");

  const nameError = displayNameError(displayName);
  if (nameError || !isEnglishLevel(level)) {
    return {
      fieldErrors: {
        displayName: nameError ?? undefined,
        level: isEnglishLevel(level) ? undefined : "Pick the level that sounds most like you.",
      },
    };
  }

  const supabase = await createClient();
  // RLS + column grants: a student can only update their own display_name / level / username.
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: displayName, level })
    .eq("id", userId);
  if (error) return { error: "Couldn't save your changes. Check your connection and try again." };

  revalidatePath("/", "layout");
  redirect("/profile");
}
