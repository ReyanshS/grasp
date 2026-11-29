"use client";

import Link from "next/link";
import { useActionState } from "react";
import { MailCheck } from "lucide-react";
import { logIn, signUp, type AuthFormState } from "@/lib/actions/auth";
import { PASSWORD_MIN } from "@/lib/validation";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { TextInput } from "@/components/ui/TextInput";

type Mode = "login" | "signup";

const COPY = {
  login: {
    title: "Welcome back",
    body: "Log in to keep practicing.",
    submit: "Log in",
    switchText: "New to Grasp?",
    switchLink: "Create an account",
    switchHref: "/signup",
    passwordAutocomplete: "current-password",
  },
  signup: {
    title: "Create your account",
    body: "Practice speaking English with your friends.",
    submit: "Create account",
    switchText: "Already have an account?",
    switchLink: "Log in",
    switchHref: "/login",
    passwordAutocomplete: "new-password",
  },
} as const;

type AuthFormProps = {
  mode: Mode;
  /** Shown when an email link didn't work. */
  notice?: string;
  /** Where to go after logging in (set by the proxy redirect). */
  next?: string;
};

export function AuthForm({ mode, notice, next }: AuthFormProps) {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(
    mode === "login" ? logIn : signUp,
    {},
  );
  const copy = COPY[mode];

  if (state.checkEmail) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-lg py-section text-center">
        <MailCheck aria-hidden size={48} strokeWidth={1.75} className="text-muted" />
        <h1 className="mt-base text-display-lg text-ink">Check your email</h1>
        <p className="mt-sm max-w-[40ch] text-body-md break-words text-body">
          We sent a link to {state.email}. Open it on this phone to finish signing up.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} noValidate className="flex flex-1 flex-col px-base pt-xxl">
      {next && <input type="hidden" name="next" value={next} />}
      <h1 className="text-display-xl text-ink">{copy.title}</h1>
      <p className="mt-xs text-body-md text-body">{copy.body}</p>

      <div className="mt-xl flex flex-col gap-base">
        {notice && !state.error && <ErrorBanner>{notice}</ErrorBanner>}
        {state.error && <ErrorBanner>{state.error}</ErrorBanner>}

        <TextInput
          label="Email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          defaultValue={state.email}
          required
          helper={state.fieldErrors?.email ? { tone: "error", text: state.fieldErrors.email } : null}
        />
        <TextInput
          label="Password"
          name="password"
          type="password"
          autoComplete={copy.passwordAutocomplete}
          minLength={mode === "signup" ? PASSWORD_MIN : undefined}
          required
          helper={
            state.fieldErrors?.password
              ? { tone: "error", text: state.fieldErrors.password }
              : mode === "signup"
                ? { tone: "neutral", text: `At least ${PASSWORD_MIN} characters.` }
                : null
          }
        />
      </div>

      <div className="mt-auto pt-xl pb-[calc(var(--spacing-lg)+env(safe-area-inset-bottom))]">
        <Button type="submit" pending={pending}>
          {copy.submit}
        </Button>
        <p className="mt-base text-center text-body-sm text-muted">
          {copy.switchText}{" "}
          <Link
            href={copy.switchHref}
            className="inline-flex min-h-touch-min items-center text-link text-ink underline underline-offset-2"
          >
            {copy.switchLink}
          </Link>
        </p>
      </div>
    </form>
  );
}
