export type AvatarSize = "sm" | "md" | "lg" | "xl";

const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: "size-avatar-sm text-caption-sm",
  md: "size-avatar-md text-title-md",
  lg: "size-avatar-lg text-title-md max-[359px]:size-[56px]",
  xl: "size-avatar-xl text-display-sm",
};

/** First letters of up to two words, uppercase. */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? [parts[0]?.[0], parts[parts.length - 1]?.[0]] : [parts[0]?.[0], parts[0]?.[1]];
  return letters.filter(Boolean).join("").toUpperCase() || "?";
}

type AvatarProps = {
  name: string;
  size?: AvatarSize;
  /** "Spoke today" ring: 2px canvas gap, then 2px Ember (celebrates a friend showing up). Say it in the parent's label too. */
  spokeToday?: boolean;
  className?: string;
};

/** Initials on surface-strong. Photos aren't in the data model yet. */
export function Avatar({ name, size = "md", spokeToday = false, className = "" }: AvatarProps) {
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-surface-strong font-semibold text-ink select-none ${SIZE_CLASSES[size]} ${
        spokeToday ? "ring-2 ring-accent ring-offset-2 ring-offset-canvas" : ""
      } ${className}`}
    >
      {initials(name)}
    </span>
  );
}
