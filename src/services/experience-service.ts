import "server-only";
import sql from "mssql";
import { formatIndiaDate } from "@/lib/date";
import { getDb } from "@/lib/db";
import type { SessionUser } from "@/types/auth";
import type { Experience, ExperienceRow } from "@/types/experience";
import type { SaveStatus } from "@/types/save-status";
import type { SaveExperienceValues } from "@/validation/experience-schema";

/** For example "2024-06" */
const toMonth = (date: Date) => date.toISOString().slice(0, 7);

function toExperience(row: ExperienceRow): Experience {
  return {
    id: row.experienceId,
    uniqueId: row.uniqueId,
    jobTitle: row.jobTitle,
    company: row.company,
    location: row.location,
    startMonth: toMonth(row.startDate),
    endMonth: row.endDate && toMonth(row.endDate),
    description: row.description,
    active: row.isActive,
    sequence: row.sequence,
    createdBy: row.createdBy,
    createdOn: formatIndiaDate(row.createdOn),
    modifiedBy: row.lastModifiedBy ?? "",
    modifiedOn: row.lastModifiedOn ? formatIndiaDate(row.lastModifiedOn) : "",
  };
}

/** Loads all experience of one user with dbo.usp_GetExperience. */
export async function getExperience(userId: number) {
  const db = await getDb();
  const result = await db
    .request()
    .input("UserId", sql.Int, userId)
    .execute<ExperienceRow>("dbo.usp_GetExperience");
  return result.recordset.map(toExperience);
}

/** Creates (id = 0) or updates (id > 0) a row with dbo.usp_SaveExperience. */
export async function saveExperience(
  values: SaveExperienceValues,
  user: SessionUser,
) {
  const db = await getDb();
  const result = await db
    .request()
    .input("ExperienceId", sql.Int, values.id)
    .input("JobTitle", sql.NVarChar(100), values.jobTitle)
    .input("Company", sql.NVarChar(200), values.company)
    .input("Location", sql.NVarChar(100), values.location)
    .input("StartDate", sql.Date, new Date(values.startMonth))
    .input("EndDate", sql.Date, values.endMonth && new Date(values.endMonth))
    .input("Description", sql.NVarChar(1000), values.description)
    .input("IsActive", sql.Bit, values.active)
    .input("Sequence", sql.Int, values.sequence)
    .input("UserId", sql.Int, user.userId)
    .input("UserName", sql.VarChar(50), user.username)
    .execute<[SaveStatus & { ExperienceId: number }, ExperienceRow]>(
      "dbo.usp_SaveExperience",
    );
  const [[status], rows] = result.recordsets;
  if (status.Success !== 1) {
    return { success: false as const, message: status.Message };
  }
  return {
    success: true as const,
    message: status.Message,
    id: status.ExperienceId,
    items: rows.map(toExperience),
  };
}
