import { Skeleton } from "@/components/ui/Skeleton";

export default function HistoryLoading() {
  return (
    <div aria-busy="true" aria-label="Loading your recordings">
      <div className="h-top-bar" />
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="flex flex-col gap-sm border-b border-hairline-soft px-base py-md">
          <Skeleton className="h-md w-[80px]" />
          <Skeleton className="h-base w-3/4" />
          <Skeleton className="h-[36px] w-full rounded-full" />
        </div>
      ))}
    </div>
  );
}
