import type { Metadata } from "next";
import { Suspense } from "react";
import { ObjectiveManager } from "@/components/sections/objective-manager";
import { ObjectiveSkeleton } from "@/components/skeletons/table-skeleton";
import { requireSession } from "@/lib/session";
import { getObjective } from "@/services/objective-service";
import { getSubMenu } from "@/services/navigation-service";

export const metadata: Metadata = {
  title: "Objective",
  robots: { index: false, follow: false },
};

async function ObjectiveContent() {
  const { userId } = await requireSession();
  const [objectives, subMenu] = await Promise.all([
    getObjective(userId),
    getSubMenu(["loginObjective"]),
  ]);
  return (
    <ObjectiveManager
      title={subMenu?.label ?? "Objective"}
      initialObjectives={objectives}
    />
  );
}

export default function Objective() {
  return (
    <Suspense fallback={<ObjectiveSkeleton />}>
      <ObjectiveContent />
    </Suspense>
  );
}
