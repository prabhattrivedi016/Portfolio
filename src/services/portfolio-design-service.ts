import "server-only";
import sql from "mssql";
import { defaultDesign, isDesign } from "@/config/portfolio";
import { getDb } from "@/lib/db";
import type { SessionUser } from "@/types/auth";
import type { PortfolioDesign, PortfolioDesignRow } from "@/types/portfolio-design";
import type { SaveStatus } from "@/types/save-status";

/** Loads every design with dbo.usp_GetPortfolioDesign; one of them is selected. */
export async function getPortfolioDesigns(userId: number): Promise<PortfolioDesign[]> {
  const db = await getDb();
  const result = await db
    .request()
    .input("UserId", sql.Int, userId)
    .execute<PortfolioDesignRow>("dbo.usp_GetPortfolioDesign");
  // Skips designs whose files were removed from the project.
  const rows = result.recordset.filter((row) => isDesign(row.designCode));
  const hasChoice = rows.some((row) => row.isSelected);
  return rows.map((row) => ({
    id: row.portfolioDesignId,
    code: row.designCode,
    name: row.designName,
    type: row.designType,
    selected: hasChoice ? row.isSelected : row.designCode === defaultDesign,
  }));
}

/** Saves the design the user chose with dbo.usp_SavePortfolioDesign. */
export async function savePortfolioDesign(id: number, user: SessionUser) {
  const db = await getDb();
  const result = await db
    .request()
    .input("PortfolioDesignId", sql.Int, id)
    .input("UserId", sql.Int, user.userId)
    .input("UserName", sql.VarChar(50), user.username)
    .execute<SaveStatus>("dbo.usp_SavePortfolioDesign");
  const [status] = result.recordset;
  return { success: status.Success === 1, message: status.Message };
}
