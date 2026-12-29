import "server-only";
import sql from "mssql";
import { getDb } from "@/lib/db";
import type { PickListItem } from "@/types/pick-list";

/** Loads one list from PickListMaster with dbo.usp_GetPickList. */
export async function getPickList(name: string): Promise<PickListItem[]> {
  const db = await getDb();
  const result = await db
    .request()
    .input("Name", sql.VarChar(20), name)
    .execute<{ pickListId: number; value: string }>("dbo.usp_GetPickList");
  return result.recordset.map((row) => ({ id: row.pickListId, value: row.value }));
}
