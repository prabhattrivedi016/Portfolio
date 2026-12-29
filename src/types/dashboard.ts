import type { SectionKey } from "@/config/sections";

/** Number of rows in one section */
export interface SectionCount {
  section: SectionKey;
  total: number;
  active: number;
}

/** One of the latest changes, as returned by dbo.usp_GetDashboard */
export interface RecentChange {
  section: SectionKey;
  title: string;
  action: "Added" | "Updated";
  changedBy: string;
  changedOn: Date;
}
