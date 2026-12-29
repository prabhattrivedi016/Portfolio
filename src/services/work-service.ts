import "server-only";
import sql from "mssql";
import { formatIndiaDate } from "@/lib/date";
import { getDb } from "@/lib/db";
import type { SessionUser } from "@/types/auth";
import type { Work, WorkRow } from "@/types/work";
import type { SaveStatus } from "@/types/save-status";
import type { SaveWorkValues } from "@/validation/work-schema";

function toWork(row: WorkRow): Work {
  return {
    id: row.workId,
    uniqueId: row.uniqueId,
    projectName: row.projectName,
    role: row.role,
    technologies: row.technologies,
    liveUrl: row.liveUrl,
    codeUrl: row.codeUrl,
    description: row.description,
    active: row.isActive,
    sequence: row.sequence,
    createdBy: row.createdBy,
    createdOn: formatIndiaDate(row.createdOn),
    modifiedBy: row.lastModifiedBy ?? "",
    modifiedOn: row.lastModifiedOn ? formatIndiaDate(row.lastModifiedOn) : "",
  };
}

/** Loads every project of one user with dbo.usp_GetWork. */
export async function getWork(userId: number) {
  const db = await getDb();
  const result = await db
    .request()
    .input("UserId", sql.Int, userId)
    .execute<WorkRow>("dbo.usp_GetWork");
  return result.recordset.map(toWork);
}

/** Creates (id = 0) or updates (id > 0) a project with dbo.usp_SaveWork. */
export async function saveWork(
  values: SaveWorkValues,
  user: SessionUser,
) {
  const db = await getDb();
  const result = await db
    .request()
    .input("WorkId", sql.Int, values.id)
    .input("ProjectName", sql.NVarChar(100), values.projectName)
    .input("Role", sql.NVarChar(100), values.role)
    .input("Technologies", sql.NVarChar(300), values.technologies)
    .input("LiveUrl", sql.NVarChar(300), values.liveUrl)
    .input("CodeUrl", sql.NVarChar(300), values.codeUrl)
    .input("Description", sql.NVarChar(1000), values.description)
    .input("IsActive", sql.Bit, values.active)
    .input("Sequence", sql.Int, values.sequence)
    .input("UserId", sql.Int, user.userId)
    .input("UserName", sql.VarChar(50), user.username)
    .execute<[SaveStatus & { WorkId: number }, WorkRow]>(
      "dbo.usp_SaveWork",
    );
  const [[status], rows] = result.recordsets;
  if (status.Success !== 1) {
    return { success: false as const, message: status.Message };
  }
  return {
    success: true as const,
    message: status.Message,
    id: status.WorkId,
    items: rows.map(toWork),
  };
}
