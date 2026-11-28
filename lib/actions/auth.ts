"use server";

import type { AuthError } from "@supabase/supabase-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getUserId } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  displayNameError,
  isEmail,
  isEnglishLevel,
  normalizeUsername,
  PASSWORD_MIN,
  USERNAME_PATTERN,
  USERNAME_RULE,
} from "@/lib/validation";

export type AuthFormState = {
  /** Shown in an error banner above the button. */
  error?: string;
  fieldErrors?: { email?: string; password?: string };
  /** Sent back so the email field keeps its value after an error. */
  email?: string;
  /** Sign-up worked but the project requires email confirmation. */
  checkEmail?: boolean;
};

export type ProfileFormState = {
  error?: string;
  fieldErrors?: { username?: string; displayName?: string; level?: string };
};

const GENERIC_ERROR = "Something went wrong. Check your connection and try again.";

/** Plain-language messages for students. Never show raw error codes. */
function authErrorMessage(error: AuthError): string {
  switch (error.code) {
    case "invalid_credentials":
      return "That email and password don't match.";
    case "user_already_exists":
      return "There's already an account with that email. Log in instead.";
    case "weak_password":
      return `Choose a stronger password: at least ${PASSWORD_MIN} characters, mixing letters and numbers.`;
    case "email_address_invalid":
      return "That email address doesn't look right.";
    case "email_not_confirmed":
      return "Confirm your email first. Check your inbox for the link.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Too many tries. Wait a minute, then try again.";
    case "signup_disabled":
      return "New accounts are turned off right now.";
    default:
      return GENERIC_ERROR;
  }
}

/** Only same-site paths like "/profile" — never "//evil.com" or a full URL. */
function safeNextPath(raw: FormDataEntryValue | null): string {
  const next = typeof raw === "string" ? raw : "";
  return next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/";
}

function readCredentials(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  return { email, password };
}

export async function logIn(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const { email, password } = readCredentials(formData);

  const fieldErrors: AuthFormState["fieldErrors"] = {};
  if (!isEmail(email)) fieldErrors.email = "Enter the email you signed up with.";
  if (!password) fieldErrors.password = "Enter your password.";
  if (fieldErrors.email || fieldErrors.password) return { fieldErrors, email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: authErrorMessage(error), email };

  redirect(safeNextPath(formData.get("next")));
}

export async function signUp(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const { email, password } = readCredentials(formData);

  const fieldErrors: AuthFormState["fieldErrors"] = {};
  if (!isEmail(email)) fieldErrors.email = "Enter an email address, like name@example.com.";
  if (password.length < PASSWORD_MIN) fieldErrors.password = `Use at least ${PASSWORD_MIN} characters.`;
  if (fieldErrors.email || fieldErrors.password) return { fieldErrors, email };

  const origin = (await headers()).get("origin") ?? "";
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${origin}/auth/confirm` },
  });
  if (error) return { error: authErrorMessage(error), email };

  // With "Confirm email" turned on there is no session yet.
  if (!data.session) return { checkEmail: true, email };

  redirect("/onboarding");
}

export async function logOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function createProfile(_prev: ProfileFormState, formData: FormData): Promise<ProfileFormState> {
  const userId = await getUserId();
  if (!userId) redirect("/login");

  const username = normalizeUsername(String(formData.get("username") ?? ""));
  const displayName = String(formData.get("displayName") ?? "").trim();
  const level = formData.get("level");

  const fieldErrors: ProfileFormState["fieldErrors"] = {};
  if (!USERNAME_PATTERN.test(username)) fieldErrors.username = USERNAME_RULE;
  const nameError = displayNameError(displayName);
  if (nameError) fieldErrors.displayName = nameError;
  if (!isEnglishLevel(level)) fieldErrors.level = "Pick the level that sounds most like you.";
  if (fieldErrors.username || fieldErrors.displayName || !isEnglishLevel(level)) return { fieldErrors };

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .insert({ id: userId, username, display_name: displayName, level });

  if (error) {
    // 23505 = unique violation: the username was taken (or the profile already exists).
    if (error.code === "23505") {
      if (error.message.includes("username")) return { fieldErrors: { username: "Taken. Try another." } };
      redirect("/");
    }
    return { error: GENERIC_ERROR };
  }

  redirect("/");
}
