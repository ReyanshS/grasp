"use client";

import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { RetryButton } from "@/components/ui/RetryButton";

/** Catches failures above the tab screens (e.g. loading the profile in the tab layout). */
export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-dvh flex-col px-base pt-[calc(var(--spacing-xxl)+env(safe-area-inset-top))]">
      <ErrorBanner action={<RetryButton onRetry={reset} />}>
        Grasp couldn&apos;t load. Check your connection.
      </ErrorBanner>
    </main>
  );
}
