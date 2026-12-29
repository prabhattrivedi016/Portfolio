import { Skeleton, SkeletonPage } from "@/components/ui/skeleton";

/** Placeholder for the public portfolio: profile, artwork, menu and first section. */
export const PortfolioSkeleton = () => (
  <SkeletonPage>
    <div className="min-h-dvh overflow-hidden bg-white px-[max(18px,4.7vw)] py-10 lg:py-20">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <div className="flex items-center gap-5">
            <Skeleton className="size-28 shrink-0 lg:size-36" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-8 w-full max-w-52 lg:h-11" />
              <Skeleton className="h-8 w-full max-w-72 lg:h-11" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <div className="mt-7 max-w-xl space-y-3">
            <Skeleton className="h-4" />
            <Skeleton className="h-4" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            {["w-28", "w-28", "w-32", "w-28"].map((width, index) => (
              <Skeleton key={index} className={`h-11 ${width}`} />
            ))}
          </div>
        </div>
        <Skeleton className="h-64 lg:h-96" />
      </div>
      <Skeleton className="mx-auto mt-12 h-12 max-w-3xl" />
      <Skeleton className="mt-14 h-10 w-52" />
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {[1, 2, 3].map((card) => (
          <Skeleton key={card} className="h-48" />
        ))}
      </div>
    </div>
  </SkeletonPage>
);
