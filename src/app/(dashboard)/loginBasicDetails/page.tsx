import type { Metadata } from "next";
import { Suspense } from "react";
import { BasicDetailsManager } from "@/components/sections/basic-details-manager";
import { BasicDetailsSkeleton } from "@/components/skeletons/table-skeleton";
import { requireSession } from "@/lib/session";
import { getBasicDetails } from "@/services/basic-details-service";
import { getSubMenu } from "@/services/navigation-service";
import { getPickList } from "@/services/pick-list-service";

export const metadata: Metadata = {
  title: "Basic Details",
  robots: { index: false, follow: false },
};

async function BasicDetailsContent() {
  const { userId } = await requireSession();
  const [details, genders, subMenu] = await Promise.all([
    getBasicDetails(userId),
    getPickList("gender"),
    getSubMenu(["loginBasicDetails"]),
  ]);
  return (
    <BasicDetailsManager
      title={subMenu?.label ?? "Basic Details"}
      initialDetails={details}
      genders={genders}
    />
  );
}

export default function BasicDetails() {
  return (
    <Suspense fallback={<BasicDetailsSkeleton />}>
      <BasicDetailsContent />
    </Suspense>
  );
}
