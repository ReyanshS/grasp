import { Skeleton } from "@/components/ui/Skeleton";

export default function NewRoleplayLoading() {
  return (
    <div aria-busy="true" aria-label="Loading scenes">
      <div className="h-top-bar" />
      <div className="flex gap-sm overflow-hidden px-base pt-sm">
        {["w-[96px]", "w-[88px]", "w-[112px]", "w-[92px]"].map((w) => (
          <Skeleton key={w} className={`h-[40px] shrink-0 rounded-full ${w}`} />
        ))}
      </div>
      <div className="mt-lg flex flex-col gap-md px-base">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-[136px] w-full rounded-md" />
        ))}
      </div>
    </div>
  );
}
