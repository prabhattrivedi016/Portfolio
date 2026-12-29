import "server-only";
import sql from "mssql";
import { getDb } from "@/lib/db";
import type { RecentChange, SectionCount } from "@/types/dashboard";

/** Loads the numbers and latest changes of one user with dbo.usp_GetDashboard. */
export async function getDashboard(userId: number) {
  const db = await getDb();
  const result = await db
    .request()
    .input("UserId", sql.Int, userId)
    .execute<[SectionCount, RecentChange]>("dbo.usp_GetDashboard");
  const [counts, changes] = result.recordsets;
  return { counts, changes };
}
