import type { Metadata } from "next";
import { Suspense } from "react";
import { SkillManager } from "@/components/sections/skill-manager";
import { SkillsSkeleton } from "@/components/skeletons/table-skeleton";
import { requireSession } from "@/lib/session";
import { getSubMenu } from "@/services/navigation-service";
import { getPickList } from "@/services/pick-list-service";
import { getSkills } from "@/services/skill-service";

export const metadata: Metadata = {
  title: "Technical Skills",
  robots: { index: false, follow: false },
};

async function SkillsContent() {
  const { userId } = await requireSession();
  const [skills, groups, subMenu] = await Promise.all([
    getSkills(userId),
    getPickList("skillGroup"),
    getSubMenu(["loginTechnicalSkills"]),
  ]);
  return (
    <SkillManager
      title={subMenu?.label ?? "Technical Skills"}
      initialSkills={skills}
      groups={groups}
    />
  );
}

export default function TechnicalSkills() {
  return (
    <Suspense fallback={<SkillsSkeleton />}>
      <SkillsContent />
    </Suspense>
  );
}
