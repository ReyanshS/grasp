"use client";

import Link from "next/link";
import { Mic } from "lucide-react";

type Size = "lg" | "sm";

const SIZE = {
  // 88px (76px on small phones); the roleplay composer uses 64px.
  lg: "size-record-button max-[359px]:size-[76px]",
  sm: "size-record-button-sm",
} as const;

const RING = "ring-2 ring-ink ring-offset-4 ring-offset-canvas";
const PRESS = "transition-transform duration-(--duration-fast) active:scale-[0.94] motion-reduce:transition-none motion-reduce:active:scale-100";

function Face({ recording }: { recording: boolean }) {
  return recording ? (
    // Rounded stop square (28px), morphs in over 200ms.
    <span aria-hidden className="block size-[28px] rounded-xs bg-on-accent transition-all duration-(--duration-base) motion-reduce:transition-none" />
  ) : (
    <Mic aria-hidden size={32} strokeWidth={1.75} className="text-on-accent" />
  );
}

type RecordButtonProps = {
  size?: Size;
  recording?: boolean;
  disabled?: boolean;
  onPress: () => void;
  label: string;
};

/** The Ember record / stop button. The most important control in the app. */
export function RecordButton({ size = "lg", recording = false, disabled = false, onPress, label }: RecordButtonProps) {
  return (
    <button
      type="button"
      onClick={onPress}
      aria-disabled={disabled || undefined}
      aria-label={label}
      aria-pressed={recording}
      disabled={disabled}
      className={`flex items-center justify-center rounded-full ${SIZE[size]} ${RING} ${PRESS} ${
        disabled ? "bg-accent-disabled" : "bg-accent"
      }`}
    >
      <Face recording={recording} />
    </button>
  );
}

/** Same look, as a link (Home → record screen). */
export function RecordLink({ href, label, onSurface = false }: { href: string; label: string; onSurface?: boolean }) {
  // Inside a surface-soft card the 4px gap must match the card, not the canvas.
  const ring = onSurface ? RING.replace("ring-offset-canvas", "ring-offset-surface-soft") : RING;
  return (
    <Link
      href={href}
      aria-label={label}
      className={`flex items-center justify-center rounded-full bg-accent ${SIZE.lg} ${ring} ${PRESS}`}
    >
      <Face recording={false} />
    </Link>
  );
}
