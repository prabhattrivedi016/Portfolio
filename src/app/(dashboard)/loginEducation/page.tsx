import type { Metadata } from "next";
import { Suspense } from "react";
import { EducationManager } from "@/components/sections/education-manager";
import { EducationSkeleton } from "@/components/skeletons/table-skeleton";
import { requireSession } from "@/lib/session";
import { getEducation } from "@/services/education-service";
import { getSubMenu } from "@/services/navigation-service";

export const metadata: Metadata = {
  title: "Education",
  robots: { index: false, follow: false },
};

async function EducationContent() {
  const { userId } = await requireSession();
  const [education, subMenu] = await Promise.all([
    getEducation(userId),
    getSubMenu(["loginEducation"]),
  ]);
  return (
    <EducationManager
      title={subMenu?.label ?? "Education"}
      initialEducation={education}
    />
  );
}

export default function Education() {
  return (
    <Suspense fallback={<EducationSkeleton />}>
      <EducationContent />
    </Suspense>
  );
}
