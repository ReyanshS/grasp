import { AlertCircle, Check } from "lucide-react";
import { useId, type InputHTMLAttributes, type ReactNode } from "react";

type Helper = { tone: "error" | "ok" | "neutral"; text: ReactNode };

type TextInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  label: string;
  /** Line under the field: an error (AlertCircle), a confirmation (Check), or a plain hint. */
  helper?: Helper | null;
  /** Something fixed before the text, e.g. "@". */
  prefix?: string;
};

export function TextInput({ label, helper, prefix, className = "", ...rest }: TextInputProps) {
  const id = useId();
  const helperId = `${id}-helper`;
  const isError = helper?.tone === "error";

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-xs block text-caption text-muted">
        {label}
      </label>
      <div
        className={`flex h-[56px] items-center rounded-sm border bg-canvas px-md ${
          isError
            ? "border-error shadow-[inset_0_0_0_1px_var(--color-error)]"
            : "border-border-strong focus-within:border-ink focus-within:shadow-[inset_0_0_0_1px_var(--color-ink)]"
        }`}
      >
        {prefix && (
          <span aria-hidden className="pr-xxs text-body-md text-muted">
            {prefix}
          </span>
        )}
        <input
          id={id}
          aria-invalid={isError || undefined}
          aria-describedby={helper ? helperId : undefined}
          // 16px text so iOS Safari doesn't zoom in on focus.
          className="h-full w-full min-w-0 bg-transparent text-body-md text-ink outline-none placeholder:text-muted-soft focus-visible:outline-none"
          {...rest}
        />
      </div>
      {helper && (
        <p
          id={helperId}
          aria-live="polite"
          className={`mt-xs flex items-start gap-xs text-body-sm ${
            helper.tone === "neutral" ? "text-muted" : "text-ink"
          }`}
        >
          {helper.tone === "error" && (
            <AlertCircle aria-hidden size={18} strokeWidth={1.75} className="mt-xxs shrink-0 text-error" />
          )}
          {helper.tone === "ok" && <Check aria-hidden size={18} strokeWidth={1.75} className="mt-xxs shrink-0" />}
          {/* Error words: Ember on light; ink on dark, where small Ember text is below 4.5:1. */}
          <span className={helper.tone === "error" ? "text-error dark:text-ink" : undefined}>{helper.text}</span>
        </p>
      )}
    </div>
  );
}
