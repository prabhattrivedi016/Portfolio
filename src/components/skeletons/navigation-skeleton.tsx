import { DrawerSkeleton, HeaderSkeleton } from "@/components/skeletons/shared";
import { Skeleton, SkeletonPage } from "@/components/ui/skeleton";

/** Same shape as the sub-menu list and its drawer */
export const NavigationSkeleton = () => (
  <SkeletonPage>
    <HeaderSkeleton actions />
    <div className="grid items-start gap-2 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="h-11 bg-[#eff6ff]" />
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="flex items-center gap-4 px-4 py-3.5">
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-20" />
            </div>
            <Skeleton className="hidden h-10 w-24 xl:block" />
            <Skeleton className="hidden h-10 w-24 xl:block" />
            <Skeleton className="h-7 w-24" />
            <Skeleton className="size-7" />
          </div>
        ))}
      </div>
      <DrawerSkeleton fields={7} />
    </div>
  </SkeletonPage>
);
