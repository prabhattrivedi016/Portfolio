import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PortfolioSkeleton } from "@/components/skeletons/portfolio-skeleton";
import { LivePortfolio } from "@/components/portfolio/live-portfolio";
import { isDesign } from "@/config/portfolio";

type Props = PageProps<"/portfolio/[design]">;

export const metadata: Metadata = {
  title: "Portfolio design",
  robots: { index: false, follow: false },
};

async function Design({ params }: Props) {
  const { design } = await params;
  if (!isDesign(design)) notFound();
  return <LivePortfolio design={design} />;
}

/** Preview of one design with the saved details. */
export default function DesignPreview(props: Props) {
  return (
    <Suspense fallback={<PortfolioSkeleton />}>
      <Design {...props} />
    </Suspense>
  );
}
