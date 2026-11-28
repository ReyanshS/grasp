import { Skeleton } from "@/components/ui/Skeleton";

/** Same shapes as the Profile screen: avatar, name, stats, streak card, grid. */
export default function ProfileLoading() {
  return (
    <div aria-busy="true" aria-label="Loading your profile">
      <div className="h-top-bar" />
      <div className="flex flex-col items-center px-base pt-sm">
        <Skeleton className="size-avatar-xl rounded-full" />
        <Skeleton className="mt-md h-lg w-[160px]" />
        <Skeleton className="mt-sm h-base w-[120px]" />
      </div>
      <div className="mt-lg grid grid-cols-3 gap-base px-base">
        <Skeleton className="h-xxl" />
        <Skeleton className="h-xxl" />
        <Skeleton className="h-xxl" />
      </div>
      <div className="mt-lg px-base">
        <Skeleton className="h-[120px] rounded-md" />
      </div>
      <div className="mt-lg grid grid-cols-3 gap-xs px-base">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="aspect-square" />
        ))}
      </div>
    </div>
  );
}
