import type { Metadata } from "next";
import { Suspense } from "react";
import { NavigationManager } from "@/components/sections/navigation-manager";
import { NavigationSkeleton } from "@/components/skeletons/navigation-skeleton";
import { requireSession } from "@/lib/session";
import { getNavigation } from "@/services/navigation-service";

export const metadata: Metadata = {
  title: "Navigation Pane",
  robots: { index: false, follow: false },
};

async function NavigationPaneContent() {
  const { userId } = await requireSession();
  return <NavigationManager initialItems={await getNavigation(userId)} />;
}

export default function NavigationPane() {
  return (
    <Suspense fallback={<NavigationSkeleton />}>
      <NavigationPaneContent />
    </Suspense>
  );
}
