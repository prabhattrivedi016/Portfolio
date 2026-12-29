import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { DashboardSummary } from "@/components/sections/dashboard-summary";
import { GreetingCard } from "@/components/sections/greeting-card";
import {
  GreetingSkeleton,
  SummarySkeleton,
} from "@/components/skeletons/dashboard-skeleton";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export default function Dashboard() {
  return (
    <>
      <PageHeader title="Dashboard" />
      <Suspense fallback={<GreetingSkeleton />}>
        <GreetingCard />
      </Suspense>
      <Suspense fallback={<SummarySkeleton />}>
        <DashboardSummary />
      </Suspense>
    </>
  );
}
