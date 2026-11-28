type LargeTitleProps = {
  children: React.ReactNode;
  /** Small label above the title, e.g. today's date on Home. */
  eyebrow?: React.ReactNode;
  /** Trailing element in the title row, e.g. the streak pill. */
  trailing?: React.ReactNode;
};

export function LargeTitle({ children, eyebrow, trailing }: LargeTitleProps) {
  return (
    <div className="flex items-end justify-between gap-md px-base pt-sm pb-md">
      <div className="min-w-0">
        {eyebrow && <p className="text-micro-label uppercase text-muted">{eyebrow}</p>}
        <h1 className="text-display-xl text-ink">{children}</h1>
      </div>
      {trailing}
    </div>
  );
}
