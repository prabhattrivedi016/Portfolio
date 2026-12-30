import { Fragment, Suspense } from "react";
import { PortfolioSkeleton } from "@/components/skeletons/portfolio-skeleton";
import { AnimatedPage } from "@/components/portfolio/animated-page";
import { AutoRefresh } from "@/components/portfolio/auto-refresh";
import { ClassicPage } from "@/components/portfolio/classic-page";
import { MotionEffects } from "@/components/portfolio/motion-effects";
import { PortfolioActions } from "@/components/portfolio/portfolio-actions";
import { isAnimated, portfolioUserId, type DesignId } from "@/config/portfolio";
import { getPortfolio, getSelectedDesign } from "@/services/portfolio-service";

async function Content({ design }: { design?: DesignId }) {
  const [data, shown] = await Promise.all([
    getPortfolio(portfolioUserId),
    design ?? getSelectedDesign(portfolioUserId),
  ]);
  return (
    <Fragment key={shown}>
      {isAnimated(shown) ? (
        <>
          <AnimatedPage data={data} design={shown} />
          <MotionEffects />
        </>
      ) : (
        <ClassicPage data={data} design={shown} />
      )}
      <PortfolioActions />
    </Fragment>
  );
}

/**
 * The portfolio with the details saved in the database. Without `design` it uses the one
 * chosen in the admin panel. An open page follows every change.
 */
export function LivePortfolio({ design }: { design?: DesignId }) {
  return (
    <>
      <Suspense fallback={<PortfolioSkeleton />}>
        <Content design={design} />
      </Suspense>
      <AutoRefresh />
    </>
  );
}
