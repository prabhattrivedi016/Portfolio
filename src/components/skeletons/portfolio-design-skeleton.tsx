import { HeaderSkeleton } from "@/components/skeletons/shared";
import { Skeleton, SkeletonPage } from "@/components/ui/skeleton";

/** Same shape as the Portfolio Design page */
export const PortfolioDesignSkeleton = () => (
  <SkeletonPage>
    <HeaderSkeleton actions />
    <div className="flex gap-2 pb-3">
      {["w-14", "w-27", "w-22"].map((width) => (
        <Skeleton key={width} className={`h-11 ${width}`} />
      ))}
    </div>
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 12 }, (_, index) => (
        <div key={index} className="rounded-2xl border border-slate-200 bg-white p-2">
          <Skeleton className="aspect-[640/430]" />
          <Skeleton className="mt-3 h-5 w-28" />
          <Skeleton className="mt-3 h-11" />
        </div>
      ))}
    </div>
  </SkeletonPage>
);
