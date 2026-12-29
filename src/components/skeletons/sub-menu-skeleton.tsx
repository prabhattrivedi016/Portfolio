import { HeaderSkeleton } from "@/components/skeletons/shared";
import { SkeletonPage } from "@/components/ui/skeleton";

/** Sub-menu pages only have a header so far */
export const SubMenuSkeleton = () => (
  <SkeletonPage>
    <HeaderSkeleton />
  </SkeletonPage>
);
