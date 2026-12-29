import { Skeleton, SkeletonPage } from "@/components/ui/skeleton";

/** Same shape as the greeting card */
export const GreetingSkeleton = () => (
  <SkeletonPage>
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 pl-6 sm:p-6 sm:pl-8 md:flex-row md:items-center">
      <div className="flex flex-1 items-center gap-4">
        <Skeleton className="size-13 shrink-0" />
        <div className="flex-1 space-y-2.5">
          <Skeleton className="h-8 w-full max-w-72" />
          <Skeleton className="h-4 w-full max-w-80" />
        </div>
      </div>
      <div className="flex gap-3">
        <Skeleton className="h-11 w-28" />
        <Skeleton className="h-11 w-28" />
      </div>
    </div>
  </SkeletonPage>
);

/** Same shape as the section cards and the latest changes */
export const SummarySkeleton = () => (
  <SkeletonPage>
    <div className="mt-2 grid grid-cols-2 gap-2 lg:grid-cols-4">
      {Array.from({ length: 8 }, (_, index) => (
        <div
          key={index}
          className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4"
        >
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-8 w-10" />
          <Skeleton className="h-4 w-full max-w-32" />
        </div>
      ))}
    </div>
    <div className="mt-2 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="px-4 py-3">
        <Skeleton className="h-6 w-32" />
      </div>
      <div className="h-11 bg-[#eff6ff]" />
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className="flex gap-4 px-4 py-3">
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-24" />
        </div>
      ))}
    </div>
  </SkeletonPage>
);
