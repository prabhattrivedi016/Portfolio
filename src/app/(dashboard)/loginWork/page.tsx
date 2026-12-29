import type { Metadata } from "next";
import { Suspense } from "react";
import { WorkManager } from "@/components/sections/work-manager";
import { WorkSkeleton } from "@/components/skeletons/table-skeleton";
import { requireSession } from "@/lib/session";
import { getWork } from "@/services/work-service";
import { getSubMenu } from "@/services/navigation-service";

export const metadata: Metadata = {
  title: "Work",
  robots: { index: false, follow: false },
};

async function WorkContent() {
  const { userId } = await requireSession();
  const [projects, subMenu] = await Promise.all([
    getWork(userId),
    getSubMenu(["loginWork"]),
  ]);
  return (
    <WorkManager
      title={subMenu?.label ?? "Work"}
      initialProjects={projects}
    />
  );
}

export default function Work() {
  return (
    <Suspense fallback={<WorkSkeleton />}>
      <WorkContent />
    </Suspense>
  );
}
