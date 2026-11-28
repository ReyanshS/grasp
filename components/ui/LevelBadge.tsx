import type { EnglishLevel } from "@/lib/validation";

export function LevelBadge({ level }: { level: EnglishLevel }) {
  return (
    <span className="inline-flex items-center rounded-full border border-border-strong px-sm py-[3px] text-badge text-ink">
      <span className="sr-only">English level </span>
      {level}
    </span>
  );
}
