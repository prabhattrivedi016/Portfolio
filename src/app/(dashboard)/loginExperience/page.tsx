import type { Metadata } from "next";
import { Suspense } from "react";
import { ExperienceManager } from "@/components/sections/experience-manager";
import { ExperienceSkeleton } from "@/components/skeletons/table-skeleton";
import { requireSession } from "@/lib/session";
import { getExperience } from "@/services/experience-service";
import { getSubMenu } from "@/services/navigation-service";

export const metadata: Metadata = {
  title: "Experience",
  robots: { index: false, follow: false },
};

async function ExperienceContent() {
  const { userId } = await requireSession();
  const [experience, subMenu] = await Promise.all([
    getExperience(userId),
    getSubMenu(["loginExperience"]),
  ]);
  return (
    <ExperienceManager
      title={subMenu?.label ?? "Experience"}
      initialExperience={experience}
    />
  );
}

export default function Experience() {
  return (
    <Suspense fallback={<ExperienceSkeleton />}>
      <ExperienceContent />
    </Suspense>
  );
}
