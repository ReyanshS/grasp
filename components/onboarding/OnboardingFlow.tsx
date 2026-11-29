"use client";

import { useActionState, useState } from "react";
import { ChevronLeft } from "lucide-react";
import { createProfile, logOut, type ProfileFormState } from "@/lib/actions/auth";
import { LevelPicker } from "@/components/profile/LevelPicker";
import {
  displayNameError,
  DISPLAY_NAME_MAX,
  normalizeUsername,
  USERNAME_RULE,
  type EnglishLevel,
} from "@/lib/validation";
import { useUsernameAvailability, type Availability } from "@/hooks/useUsernameAvailability";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { TextInput } from "@/components/ui/TextInput";

type Helper = Parameters<typeof TextInput>[0]["helper"];

function usernameHelper(username: string, availability: Availability, serverError: string | null): Helper {
  if (serverError) return { tone: "error", text: serverError };
  switch (availability) {
    case "idle":
      return { tone: "neutral", text: "Friends add you with this. Letters, numbers and _ only." };
    case "invalid":
      return { tone: "error", text: USERNAME_RULE };
    case "checking":
      return { tone: "neutral", text: "Checking…" };
    case "available":
      return { tone: "ok", text: `@${username} is available` };
    case "taken":
      return { tone: "error", text: "Taken. Try another." };
    case "error":
      return { tone: "neutral", text: "Couldn't check right now. We'll check when you finish." };
  }
}

export function OnboardingFlow() {
  const [state, formAction, pending] = useActionState<ProfileFormState, FormData>(createProfile, {});
  const [step, setStep] = useState<1 | 2>(1);
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [level, setLevel] = useState<EnglishLevel | null>(null);
  const [touchedName, setTouchedName] = useState(false);

  // A server-side username error, tied to the username it was about. Editing the field clears it.
  const [serverUsername, setServerUsername] = useState<{ username: string; error: string } | null>(null);

  const availability = useUsernameAvailability(username);
  const nameError = displayNameError(displayName);
  const serverUsernameError = serverUsername?.username === username ? serverUsername.error : null;
  // "error" (couldn't check) still lets you continue; the server checks again.
  const step1Ready = (availability === "available" || availability === "error") && !nameError && !serverUsernameError;

  // When the server rejects step 1 fields (e.g. someone took the username a moment ago), go back to fix them.
  const [seenServerState, setSeenServerState] = useState(state);
  if (state !== seenServerState) {
    setSeenServerState(state);
    if (state.fieldErrors?.username) setServerUsername({ username, error: state.fieldErrors.username });
    if (state.fieldErrors?.username || state.fieldErrors?.displayName) {
      setTouchedName(true);
      setStep(1);
    }
  }

  return (
    <form
      action={formAction}
      noValidate
      className="flex min-h-dvh flex-1 flex-col pt-safe"
      onSubmit={(event) => {
        // Enter on step 1 means "Continue", not "finish". Log out (its own formAction) still goes through.
        const submitter = (event.nativeEvent as SubmitEvent).submitter;
        if (step === 1 && !submitter?.hasAttribute("data-logout")) {
          event.preventDefault();
          if (step1Ready) setStep(2);
        }
      }}
    >
      {/* Top bar: back on step 2, log out escape hatch on step 1. */}
      <div className="flex h-top-bar items-center justify-between px-xs">
        {step === 2 ? (
          <button
            type="button"
            onClick={() => setStep(1)}
            aria-label="Back"
            className="flex size-touch-min items-center justify-center rounded-full text-ink active:bg-surface-soft"
          >
            <ChevronLeft aria-hidden size={24} strokeWidth={1.75} />
          </button>
        ) : (
          <span className="size-touch-min" />
        )}
        <p className="text-micro-label uppercase text-muted">Step {step} of 2</p>
        {step === 1 ? (
          <Button variant="tertiary" className="mr-xs" type="submit" formAction={logOut} formNoValidate data-logout>
            Log out
          </Button>
        ) : (
          <span className="size-touch-min" />
        )}
      </div>

      {/* Step 1: username + display name. Kept in the DOM on step 2 so the form submits both. */}
      <section hidden={step !== 1} className="flex flex-1 flex-col px-base pt-lg">
        <h1 className="text-display-xl text-ink">Make your profile</h1>
        <p className="mt-xs text-body-md text-body">This is what your friends will see.</p>

        <div className="mt-xl flex flex-col gap-lg">
          <TextInput
            label="Username"
            name="username"
            prefix="@"
            value={username}
            onChange={(event) => setUsername(normalizeUsername(event.target.value))}
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            maxLength={20}
            helper={usernameHelper(username, availability, serverUsernameError)}
          />
          <TextInput
            label="Display name"
            name="displayName"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            onBlur={() => setTouchedName(true)}
            autoComplete="nickname"
            maxLength={DISPLAY_NAME_MAX}
            helper={
              (touchedName || state.fieldErrors?.displayName) && nameError
                ? { tone: "error", text: nameError }
                : { tone: "neutral", text: "Use a nickname, not your full name." }
            }
          />
        </div>

        <div className="mt-auto pt-xl pb-[calc(var(--spacing-lg)+env(safe-area-inset-bottom))]">
          <Button disabled={!step1Ready} onClick={() => setStep(2)} aria-describedby="step1-why">
            Continue
          </Button>
          {!step1Ready && (
            <p id="step1-why" className="mt-sm text-center text-body-sm text-muted">
              Pick an available username and a display name.
            </p>
          )}
        </div>
      </section>

      {/* Step 2: level. */}
      <section hidden={step !== 2} className="flex flex-1 flex-col px-base pt-lg">
        <h1 className="text-display-xl text-ink">How&apos;s your English?</h1>
        <p className="mt-xs text-body-md text-body">Pick the one that sounds most like you. You can be honest.</p>

        <div className="mt-xl">
          <LevelPicker value={level} onChange={setLevel} />
        </div>

        <div className="mt-auto flex flex-col gap-base pt-xl pb-[calc(var(--spacing-lg)+env(safe-area-inset-bottom))]">
          {state.error && <ErrorBanner>{state.error}</ErrorBanner>}
          {state.fieldErrors?.level && <ErrorBanner>{state.fieldErrors.level}</ErrorBanner>}
          <Button type="submit" pending={pending} disabled={!level} aria-describedby="step2-why">
            Start practicing
          </Button>
          {!level && (
            <p id="step2-why" className="text-center text-body-sm text-muted">
              Choose a level to finish.
            </p>
          )}
        </div>
      </section>
    </form>
  );
}
