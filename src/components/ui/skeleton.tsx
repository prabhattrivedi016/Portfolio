import type { ReactNode } from "react";

/** Grey shimmering block; set its size with className. */
export const Skeleton = ({ className = "" }: { className?: string }) => (
  <span className={`skeleton block ${className}`} />
);

/** Wraps the placeholder of a page and tells screen readers that it is loading. */
export const SkeletonPage = ({ children }: { children: ReactNode }) => (
  <div role="status">
    <span className="sr-only">Loading...</span>
    <div aria-hidden="true">{children}</div>
  </div>
);
