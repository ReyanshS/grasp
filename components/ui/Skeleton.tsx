/** Surface-strong block that pulses (static with reduced motion). Match the shape of what's loading. */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`animate-skeleton rounded-sm bg-surface-strong ${className}`} />;
}
