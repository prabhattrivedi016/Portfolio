import { Skeleton } from "@/components/ui/skeleton";

export const HeaderSkeleton = ({ actions = false }: { actions?: boolean }) => (
  <div className="-mt-1 flex flex-wrap items-center gap-2 pb-2">
    <div className="mr-auto w-full space-y-1.5 py-0.5 sm:w-auto">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-3 w-28" />
    </div>
    {actions && (
      <>
        <Skeleton className="h-10 flex-1 sm:max-w-64" />
        <Skeleton className="h-10 w-28" />
      </>
    )}
  </div>
);

/** The drawer is only visible on large screens until it is opened. */
export const DrawerSkeleton = ({ fields }: { fields: number }) => (
  <div className="hidden space-y-3 rounded-2xl border border-slate-200 bg-white p-4 lg:block">
    <Skeleton className="h-6 w-36" />
    {Array.from({ length: fields }, (_, index) => (
      <div key={index} className="space-y-1.5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-4 w-36" />
      </div>
    ))}
    <Skeleton className="h-10 w-full" />
  </div>
);
