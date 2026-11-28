import { AlertCircle } from "lucide-react";
import type { ReactNode } from "react";

type ErrorBannerProps = {
  children: ReactNode;
  /** Optional "Try again" style action. */
  action?: ReactNode;
};

export function ErrorBanner({ children, action }: ErrorBannerProps) {
  return (
    <div role="alert" className="flex items-start gap-sm rounded-sm bg-error-surface p-md text-body-sm">
      <AlertCircle aria-hidden size={22} strokeWidth={1.75} className="shrink-0 text-error" />
      <div className="flex min-w-0 flex-1 flex-col items-start">
        {/* Ember words on light; ink on dark (small Ember text fails contrast there). */}
        <p className="text-error dark:text-ink">{children}</p>
        {action}
      </div>
    </div>
  );
}
