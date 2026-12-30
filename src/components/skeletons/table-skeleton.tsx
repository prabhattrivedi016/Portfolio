import { DrawerSkeleton, HeaderSkeleton } from "@/components/skeletons/shared";
import { Skeleton, SkeletonPage } from "@/components/ui/skeleton";

interface TableSkeletonProps {
  /** Width class of each filter button */
  filters?: string[];
  /** Number of columns between the first one and the status */
  columns: number;
  drawerFields: number;
}

/** Same shape as the pages with a table and a drawer */
const TableSkeleton = ({ filters, columns, drawerFields }: TableSkeletonProps) => (
  <SkeletonPage>
    <HeaderSkeleton actions />
    {filters && (
      <div className="flex flex-wrap gap-2 pb-3">
        {filters.map((width, index) => (
          <Skeleton key={index} className={`h-11 ${width}`} />
        ))}
      </div>
    )}
    <div className="grid items-start gap-2 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="h-11 bg-[#eff6ff]" />
        {Array.from({ length: 5 }, (_, row) => (
          <div key={row} className="flex items-center gap-4 px-4 py-4">
            <Skeleton className="h-5 flex-1" />
            {Array.from({ length: columns }, (_, column) => (
              <Skeleton key={column} className="hidden h-4 w-16 xl:block" />
            ))}
            <Skeleton className="h-7 w-24" />
            <Skeleton className="size-7" />
          </div>
        ))}
      </div>
      <DrawerSkeleton fields={drawerFields} />
    </div>
  </SkeletonPage>
);

export const SkillsSkeleton = () => (
  <TableSkeleton
    filters={["w-14", "w-25", "w-25", "w-27", "w-19"]}
    columns={5}
    drawerFields={10}
  />
);

export const ContactsSkeleton = () => (
  <TableSkeleton
    filters={["w-14", "w-22", "w-25", "w-19", "w-40", "w-28", "w-24"]}
    columns={3}
    drawerFields={7}
  />
);

export const UsersSkeleton = () => (
  <TableSkeleton columns={4} drawerFields={13} />
);

export const EducationSkeleton = () => (
  <TableSkeleton columns={5} drawerFields={9} />
);

export const ExperienceSkeleton = () => (
  <TableSkeleton columns={4} drawerFields={9} />
);

export const WorkSkeleton = () => (
  <TableSkeleton columns={5} drawerFields={10} />
);

export const ObjectiveSkeleton = () => (
  <TableSkeleton columns={2} drawerFields={6} />
);

export const BasicDetailsSkeleton = () => (
  <TableSkeleton columns={5} drawerFields={10} />
);
