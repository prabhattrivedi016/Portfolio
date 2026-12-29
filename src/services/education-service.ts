import "server-only";
import sql from "mssql";
import { formatIndiaDate } from "@/lib/date";
import { getDb } from "@/lib/db";
import type { SessionUser } from "@/types/auth";
import type { Education, EducationRow } from "@/types/education";
import type { SaveStatus } from "@/types/save-status";
import type { SaveEducationValues } from "@/validation/education-schema";

function toEducation(row: EducationRow): Education {
  return {
    id: row.educationId,
    uniqueId: row.uniqueId,
    degree: row.degree,
    fieldOfStudy: row.fieldOfStudy,
    institution: row.institution,
    startYear: row.startYear,
    endYear: row.endYear,
    grade: row.grade,
    active: row.isActive,
    sequence: row.sequence,
    createdBy: row.createdBy,
    createdOn: formatIndiaDate(row.createdOn),
    modifiedBy: row.lastModifiedBy ?? "",
    modifiedOn: row.lastModifiedOn ? formatIndiaDate(row.lastModifiedOn) : "",
  };
}

/** Loads all education of one user with dbo.usp_GetEducation. */
export async function getEducation(userId: number) {
  const db = await getDb();
  const result = await db
    .request()
    .input("UserId", sql.Int, userId)
    .execute<EducationRow>("dbo.usp_GetEducation");
  return result.recordset.map(toEducation);
}

/** Creates (id = 0) or updates (id > 0) a row with dbo.usp_SaveEducation. */
export async function saveEducation(
  values: SaveEducationValues,
  user: SessionUser,
) {
  const db = await getDb();
  const result = await db
    .request()
    .input("EducationId", sql.Int, values.id)
    .input("Degree", sql.NVarChar(100), values.degree)
    .input("FieldOfStudy", sql.NVarChar(100), values.fieldOfStudy)
    .input("Institution", sql.NVarChar(200), values.institution)
    .input("StartYear", sql.SmallInt, values.startYear)
    .input("EndYear", sql.SmallInt, values.endYear)
    .input("Grade", sql.NVarChar(50), values.grade)
    .input("IsActive", sql.Bit, values.active)
    .input("Sequence", sql.Int, values.sequence)
    .input("UserId", sql.Int, user.userId)
    .input("UserName", sql.VarChar(50), user.username)
    .execute<[SaveStatus & { EducationId: number }, EducationRow]>(
      "dbo.usp_SaveEducation",
    );
  const [[status], rows] = result.recordsets;
  if (status.Success !== 1) {
    return { success: false as const, message: status.Message };
  }
  return {
    success: true as const,
    message: status.Message,
    id: status.EducationId,
    items: rows.map(toEducation),
  };
}
