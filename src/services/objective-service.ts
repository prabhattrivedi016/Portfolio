import "server-only";
import sql from "mssql";
import { formatIndiaDate } from "@/lib/date";
import { getDb } from "@/lib/db";
import type { SessionUser } from "@/types/auth";
import type { Objective, ObjectiveRow } from "@/types/objective";
import type { SaveStatus } from "@/types/save-status";
import type { SaveObjectiveValues } from "@/validation/objective-schema";

function toObjective(row: ObjectiveRow): Objective {
  return {
    id: row.objectiveId,
    uniqueId: row.uniqueId,
    title: row.title,
    description: row.description,
    active: row.isActive,
    sequence: row.sequence,
    createdBy: row.createdBy,
    createdOn: formatIndiaDate(row.createdOn),
    modifiedBy: row.lastModifiedBy ?? "",
    modifiedOn: row.lastModifiedOn ? formatIndiaDate(row.lastModifiedOn) : "",
  };
}

/** Loads every objective of one user with dbo.usp_GetObjective. */
export async function getObjective(userId: number) {
  const db = await getDb();
  const result = await db
    .request()
    .input("UserId", sql.Int, userId)
    .execute<ObjectiveRow>("dbo.usp_GetObjective");
  return result.recordset.map(toObjective);
}

/** Creates (id = 0) or updates (id > 0) an objective with dbo.usp_SaveObjective. */
export async function saveObjective(
  values: SaveObjectiveValues,
  user: SessionUser,
) {
  const db = await getDb();
  const result = await db
    .request()
    .input("ObjectiveId", sql.Int, values.id)
    .input("Title", sql.NVarChar(100), values.title)
    .input("Description", sql.NVarChar(2000), values.description)
    .input("IsActive", sql.Bit, values.active)
    .input("Sequence", sql.Int, values.sequence)
    .input("UserId", sql.Int, user.userId)
    .input("UserName", sql.VarChar(50), user.username)
    .execute<[SaveStatus & { ObjectiveId: number }, ObjectiveRow]>(
      "dbo.usp_SaveObjective",
    );
  const [[status], rows] = result.recordsets;
  if (status.Success !== 1) {
    return { success: false as const, message: status.Message };
  }
  return {
    success: true as const,
    message: status.Message,
    id: status.ObjectiveId,
    items: rows.map(toObjective),
  };
}
