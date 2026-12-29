import type { Metadata } from "next";
import { Suspense } from "react";
import { PortfolioDesignManager } from "@/components/sections/portfolio-design-manager";
import { PortfolioDesignSkeleton } from "@/components/skeletons/portfolio-design-skeleton";
import { requireSession } from "@/lib/session";
import { getSubMenu } from "@/services/navigation-service";
import { getPortfolioDesigns } from "@/services/portfolio-design-service";

export const metadata: Metadata = {
  title: "Portfolio Design",
  robots: { index: false, follow: false },
};

async function PortfolioDesignContent() {
  const { userId } = await requireSession();
  const [designs, subMenu] = await Promise.all([
    getPortfolioDesigns(userId),
    getSubMenu(["loginPortfolioDesign"]),
  ]);
  return (
    <PortfolioDesignManager
      title={subMenu?.label ?? "Portfolio Design"}
      initialDesigns={designs}
    />
  );
}

export default function PortfolioDesign() {
  return (
    <Suspense fallback={<PortfolioDesignSkeleton />}>
      <PortfolioDesignContent />
    </Suspense>
  );
}
