/**
 * ~32 vertical bars (3px wide, 3px gaps) that follow the live mic level. Doubles as
 * "the mic hears you". Flat 4px dots when idle. Not animated with easing: it carries information,
 * so it still updates with reduced motion.
 */
export function LevelMeter({ levels, active }: { levels: readonly number[]; active: boolean }) {
  return (
    <div aria-hidden className="flex h-xxl items-center justify-center gap-[3px]">
      {levels.map((level, i) => (
        <span
          key={i}
          className={`w-[3px] rounded-full ${active ? "bg-ink" : "bg-surface-strong"}`}
          style={{ height: active ? `${Math.max(4, Math.round(level * 48))}px` : "4px" }}
        />
      ))}
    </div>
  );
}
