"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { AtSign, X } from "lucide-react";
import { updateProfile, type EditProfileState } from "@/lib/actions/profile";
import type { Profile } from "@/lib/auth";
import { displayNameError, DISPLAY_NAME_MAX, type EnglishLevel } from "@/lib/validation";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { TextInput } from "@/components/ui/TextInput";
import { LevelPicker } from "@/components/profile/LevelPicker";

export function EditProfileForm({ profile }: { profile: Profile }) {
  const [state, formAction, pending] = useActionState<EditProfileState, FormData>(updateProfile, {});
  const [displayName, setDisplayName] = useState(profile.display_name);
  const [level, setLevel] = useState<EnglishLevel>(profile.level);

  const nameError = displayNameError(displayName);
  const changed = displayName.trim() !== profile.display_name || level !== profile.level;
  const canSave = changed && !nameError;

  return (
    <form action={formAction} noValidate className="flex min-h-dvh flex-1 flex-col pt-safe">
      {/* Full-screen view: close on the left, centered title. */}
      <div className="grid h-top-bar grid-cols-[var(--spacing-touch-min)_1fr_var(--spacing-touch-min)] items-center px-xs">
        <Link
          href="/profile"
          aria-label="Close without saving"
          className="flex size-touch-min items-center justify-center rounded-full text-ink active:bg-surface-soft"
        >
          <X aria-hidden size={24} strokeWidth={1.75} />
        </Link>
        <h1 className="text-center text-title-md text-ink">Edit profile</h1>
        <span />
      </div>

      <div className="flex flex-1 flex-col gap-lg px-base pt-lg">
        {/* Username: shown, not editable. */}
        <div>
          <p className="mb-xs text-caption text-muted">Username</p>
          <div className="flex h-[56px] items-center gap-xs rounded-sm bg-surface-soft px-md">
            <AtSign aria-hidden size={22} strokeWidth={1.75} className="text-muted" />
            <span className="text-body-md text-ink">{profile.username}</span>
          </div>
          <p className="mt-xs text-body-sm text-muted">Friends find you by your @. It can&apos;t be changed.</p>
        </div>

        <TextInput
          label="Display name"
          name="displayName"
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
          autoComplete="nickname"
          maxLength={DISPLAY_NAME_MAX}
          helper={
            nameError || state.fieldErrors?.displayName
              ? { tone: "error", text: nameError ?? state.fieldErrors?.displayName }
              : { tone: "neutral", text: "Use a nickname, not your full name." }
          }
        />

        <div>
          <p className="mb-sm text-caption text-muted">English level</p>
          <LevelPicker value={level} onChange={setLevel} />
        </div>
      </div>

      <div className="flex flex-col gap-base px-base pt-xl pb-[calc(var(--spacing-lg)+env(safe-area-inset-bottom))]">
        {state.error && <ErrorBanner>{state.error}</ErrorBanner>}
        <Button type="submit" pending={pending} disabled={!canSave} aria-describedby="save-why">
          Save
        </Button>
        {!changed && (
          <p id="save-why" className="text-center text-body-sm text-muted">
            Change your name or level to save.
          </p>
        )}
      </div>
    </form>
  );
}
