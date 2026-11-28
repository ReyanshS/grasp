type Stat = { label: string; value: number };

export function StatGroup({ stats }: { stats: readonly Stat[] }) {
  return (
    <dl className="grid grid-cols-3">
      {stats.map(({ label, value }) => (
        <div key={label} className="flex flex-col items-center">
          <dt className="order-2 text-caption-sm text-muted">{label}</dt>
          <dd className="order-1 text-display-sm text-ink tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
