import "server-only";
import sql from "mssql";
import { formatIndiaDate } from "@/lib/date";
import { getDb } from "@/lib/db";
import type { SessionUser } from "@/types/auth";
import type { Skill, SkillRow } from "@/types/skill";
import type { SaveStatus } from "@/types/save-status";
import type { SaveSkillValues } from "@/validation/skill-schema";

function toSkill(row: SkillRow): Skill {
  return {
    id: row.skillId,
    uniqueId: row.uniqueId,
    name: row.skillName,
    groupId: row.skillGroupId,
    group: row.skillGroup,
    level: row.skillLevel,
    years: row.experienceYears,
    description: row.description,
    active: row.isActive,
    sequence: row.sequence,
    createdBy: row.createdBy,
    createdOn: formatIndiaDate(row.createdOn),
    modifiedBy: row.lastModifiedBy ?? "",
    modifiedOn: row.lastModifiedOn ? formatIndiaDate(row.lastModifiedOn) : "",
  };
}

/** Loads every skill of one user with dbo.usp_GetSkill. */
export async function getSkills(userId: number) {
  const db = await getDb();
  const result = await db
    .request()
    .input("UserId", sql.Int, userId)
    .execute<SkillRow>("dbo.usp_GetSkill");
  return result.recordset.map(toSkill);
}

/** Creates (id = 0) or updates (id > 0) a skill with dbo.usp_SaveSkill. */
export async function saveSkill(values: SaveSkillValues, user: SessionUser) {
  const db = await getDb();
  const result = await db
    .request()
    .input("SkillId", sql.Int, values.id)
    .input("SkillName", sql.NVarChar(100), values.name)
    .input("SkillGroupId", sql.Int, values.groupId)
    .input("SkillLevel", sql.TinyInt, values.level)
    .input("ExperienceYears", sql.TinyInt, values.years)
    .input("Description", sql.NVarChar(500), values.description)
    .input("IsActive", sql.Bit, values.active)
    .input("Sequence", sql.Int, values.sequence)
    .input("UserId", sql.Int, user.userId)
    .input("UserName", sql.VarChar(50), user.username)
    .execute<[SaveStatus & { SkillId: number }, SkillRow]>(
      "dbo.usp_SaveSkill",
    );
  const [[status], rows] = result.recordsets;
  if (status.Success !== 1) {
    return { success: false as const, message: status.Message };
  }
  return {
    success: true as const,
    message: status.Message,
    id: status.SkillId,
    items: rows.map(toSkill),
  };
}

/** Saves the order of all skills with dbo.usp_SaveSkillSequence. */
export async function saveSkillSequence(ids: number[], userId: number) {
  const db = await getDb();
  const result = await db
    .request()
    .input("SkillIds", sql.NVarChar(sql.MAX), JSON.stringify(ids))
    .input("UserId", sql.Int, userId)
    .execute<[SaveStatus, SkillRow]>("dbo.usp_SaveSkillSequence");
  const [[status], rows] = result.recordsets;
  if (status.Success !== 1) {
    return { success: false as const, message: status.Message };
  }
  return {
    success: true as const,
    message: status.Message,
    items: rows.map(toSkill),
  };
}
