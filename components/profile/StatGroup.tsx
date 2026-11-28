import { Skeleton } from "@/components/ui/Skeleton";

/** value null = still loading (shows a skeleton block). */
type Stat = { label: string; value: number | string | null };

/** Profile stats: equal columns split by hairlines, number in display-sm over a muted label. */
export function StatGroup({ stats }: { stats: readonly Stat[] }) {
  return (
    <dl className="grid grid-cols-3 divide-x divide-hairline">
      {stats.map(({ label, value }) => (
        <div key={label} className="flex flex-col items-center px-xs text-center">
          <dt className="order-2 mt-xxs text-caption-sm text-muted">{label}</dt>
          <dd className="order-1 text-display-sm whitespace-nowrap text-ink tabular-nums">
            {value === null ? <Skeleton className="my-xxs h-[20px] w-[40px]" /> : value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
