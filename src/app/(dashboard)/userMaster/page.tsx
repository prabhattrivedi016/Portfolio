import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { UserManager } from "@/components/sections/user-manager";
import { UsersSkeleton } from "@/components/skeletons/table-skeleton";
import { adminUserId } from "@/config/site";
import { requireSession } from "@/lib/session";
import { getSubMenu } from "@/services/navigation-service";
import { getPickList } from "@/services/pick-list-service";
import { getUsers } from "@/services/user-service";

export const metadata: Metadata = {
  title: "User Master",
  robots: { index: false, follow: false },
};

async function UsersContent() {
  const { loginUserId } = await requireSession();
  if (loginUserId !== adminUserId) notFound();
  const [users, genders, subMenu] = await Promise.all([
    getUsers(),
    getPickList("gender"),
    getSubMenu(["userMaster"]),
  ]);
  return (
    <UserManager
      title={subMenu?.label ?? "User Master"}
      initialUsers={users}
      genders={genders}
    />
  );
}

export default function UserMaster() {
  return (
    <Suspense fallback={<UsersSkeleton />}>
      <UsersContent />
    </Suspense>
  );
}
