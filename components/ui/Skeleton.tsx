/** Surface-strong block that pulses (static with reduced motion). Match the shape of what's loading. */
export function Skeleton({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return <div aria-hidden style={style} className={`animate-skeleton rounded-sm bg-surface-strong ${className}`} />;
}
