"use client";

import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { RetryButton } from "@/components/ui/RetryButton";

/** Shown when a tab screen fails to load. Plain words, never an error code. */
export default function TabError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="px-base pt-xxl">
      <ErrorBanner action={<RetryButton onRetry={reset} />}>
        Something went wrong loading this screen. Check your connection.
      </ErrorBanner>
    </div>
  );
}
