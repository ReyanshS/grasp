import { Skeleton } from "@/components/ui/Skeleton";

export default function TurnLoading() {
  return (
    <div aria-busy="true" aria-label="Loading scene" className="flex min-h-dvh flex-col">
      <div className="h-top-bar" />
      <div className="flex flex-1 flex-col gap-lg px-base pt-sm">
        <Skeleton className="h-[72px] w-full rounded-md" />
        <Skeleton className="h-[76px] w-[78%] rounded-md" />
        <Skeleton className="h-[76px] w-[78%] self-end rounded-md" />
      </div>
      <div className="flex flex-col items-center gap-md border-t border-hairline px-base pt-md pb-xl">
        <Skeleton className="h-lg w-full" />
        <Skeleton className="size-record-button-sm rounded-full" />
      </div>
    </div>
  );
}
