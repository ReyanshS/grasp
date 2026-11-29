import { Skeleton } from "@/components/ui/Skeleton";

export default function RecapLoading() {
  return (
    <div aria-busy="true" aria-label="Loading recap">
      <div className="h-top-bar" />
      <div className="flex flex-col gap-lg px-base pt-sm">
        <Skeleton className="h-[28px] w-3/4" />
        <div className="flex gap-md">
          <Skeleton className="size-avatar-md rounded-full" />
          <Skeleton className="size-avatar-md rounded-full" />
        </div>
        <Skeleton className="h-xxl w-full" />
        <Skeleton className="h-[76px] w-[78%] rounded-md" />
        <Skeleton className="h-[76px] w-[78%] self-end rounded-md" />
      </div>
    </div>
  );
}
