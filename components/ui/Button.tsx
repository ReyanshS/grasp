import { LoaderCircle } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "outline" | "tertiary" | "destructive";

// Primary is Ember and appears at most once per screen.
const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "h-xxl w-full rounded-sm bg-accent px-lg text-button-md text-on-accent active:bg-accent-pressed aria-disabled:bg-accent-disabled",
  secondary:
    "h-xxl w-full rounded-sm bg-surface-strong px-lg text-button-md text-ink aria-disabled:text-muted-soft",
  outline:
    "h-xxl w-full rounded-sm border border-ink bg-canvas px-lg text-button-md text-ink active:bg-surface-soft aria-disabled:border-hairline aria-disabled:text-muted-soft",
  tertiary: "min-h-touch-min px-sm text-button-sm text-ink active:text-muted aria-disabled:text-muted-soft",
  destructive: "min-h-touch-min px-sm text-button-sm text-error active:opacity-70 aria-disabled:text-muted-soft",
};

type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "disabled"> & {
  variant?: ButtonVariant;
  /** Shows a spinner and blocks taps while a form submits. */
  pending?: boolean;
  /** Uses aria-disabled (stays focusable, as DESIGN.md asks). Pair it with a line of text saying why. */
  disabled?: boolean;
};

export function Button({
  variant = "primary",
  pending = false,
  disabled = false,
  className = "",
  children,
  onClick,
  type = "button",
  ...rest
}: ButtonProps) {
  const blocked = disabled || pending;
  return (
    <button
      type={type}
      aria-disabled={blocked || undefined}
      aria-busy={pending || undefined}
      onClick={(event) => {
        if (blocked) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
      className={`inline-flex items-center justify-center gap-sm select-none ${VARIANT_CLASSES[variant]} ${className}`}
      {...rest}
    >
      {pending && <LoaderCircle aria-hidden size={20} strokeWidth={1.75} className="animate-spin" />}
      {children}
    </button>
  );
}
