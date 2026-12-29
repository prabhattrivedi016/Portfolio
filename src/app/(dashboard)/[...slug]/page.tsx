import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { SubMenuSkeleton } from "@/components/skeletons/sub-menu-skeleton";
import { requireSession } from "@/lib/session";
import { getSubMenu } from "@/services/navigation-service";

type Props = PageProps<"/[...slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const subMenu = await getSubMenu((await params).slug);
  return {
    title: subMenu?.label ?? "Page not found",
    robots: { index: false, follow: false },
  };
}

async function SubMenuContent({ params }: Pick<Props, "params">) {
  await requireSession();
  const subMenu = await getSubMenu((await params).slug);
  if (!subMenu) notFound();
  return <PageHeader title={subMenu.label} />;
}

/** Shows every sub-menu from the database that has no page folder of its own. */
export default function SubMenuPage({ params }: Props) {
  return (
    <Suspense fallback={<SubMenuSkeleton />}>
      <SubMenuContent params={params} />
    </Suspense>
  );
}
