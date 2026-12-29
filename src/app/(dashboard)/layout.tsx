import { Suspense } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { UserArea } from "@/components/layout/user-area";
import { Skeleton } from "@/components/ui/skeleton";
import { getSidebarLinks } from "@/services/navigation-service";

export default function DashboardLayout({ children }: LayoutProps<"/">) {
  return (
    <DashboardShell
      sidebarLinks={getSidebarLinks()}
      userArea={
        <Suspense
          fallback={<Skeleton className="h-10 w-32 rounded-full opacity-30" />}
        >
          <UserArea />
        </Suspense>
      }
    >
      {children}
    </DashboardShell>
  );
}
