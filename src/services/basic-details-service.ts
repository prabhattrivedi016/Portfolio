import "server-only";
import sql from "mssql";
import { formatIndiaDate } from "@/lib/date";
import { getDb } from "@/lib/db";
import type { SessionUser } from "@/types/auth";
import type { BasicDetails, BasicDetailsRow } from "@/types/basic-details";
import type { SaveStatus } from "@/types/save-status";
import type { SaveBasicDetailsValues } from "@/validation/basic-details-schema";

function toBasicDetails(row: BasicDetailsRow): BasicDetails {
  return {
    id: row.basicDetailsId,
    uniqueId: row.uniqueId,
    fullName: row.fullName,
    designation: row.designation,
    dateOfBirth: row.dateOfBirth && row.dateOfBirth.toISOString().slice(0, 10),
    birthDateText: row.dateOfBirth ? formatIndiaDate(row.dateOfBirth) : "",
    genderId: row.genderId,
    gender: row.gender ?? "",
    address: row.address,
    about: row.about,
    photo: row.photo,
    active: row.isActive,
    sequence: row.sequence,
    createdBy: row.createdBy,
    createdOn: formatIndiaDate(row.createdOn),
    modifiedBy: row.lastModifiedBy ?? "",
    modifiedOn: row.lastModifiedOn ? formatIndiaDate(row.lastModifiedOn) : "",
  };
}

/** Loads all details of one user with dbo.usp_GetBasicDetails. */
export async function getBasicDetails(userId: number) {
  const db = await getDb();
  const result = await db
    .request()
    .input("UserId", sql.Int, userId)
    .execute<BasicDetailsRow>("dbo.usp_GetBasicDetails");
  return result.recordset.map(toBasicDetails);
}

/** Creates (id = 0) or updates (id > 0) the details with dbo.usp_SaveBasicDetails. */
export async function saveBasicDetails(
  values: SaveBasicDetailsValues,
  user: SessionUser,
) {
  const db = await getDb();
  const result = await db
    .request()
    .input("BasicDetailsId", sql.Int, values.id)
    .input("FullName", sql.NVarChar(100), values.fullName)
    .input("Designation", sql.NVarChar(100), values.designation)
    .input(
      "DateOfBirth",
      sql.Date,
      values.dateOfBirth && new Date(values.dateOfBirth),
    )
    .input("GenderId", sql.Int, values.genderId)
    .input("Address", sql.NVarChar(300), values.address)
    .input("About", sql.NVarChar(2000), values.about)
    .input("Photo", sql.VarChar(sql.MAX), values.photo)
    .input("IsActive", sql.Bit, values.active)
    .input("Sequence", sql.Int, values.sequence)
    .input("UserId", sql.Int, user.userId)
    .input("UserName", sql.VarChar(50), user.username)
    .execute<[SaveStatus & { BasicDetailsId: number }, BasicDetailsRow]>(
      "dbo.usp_SaveBasicDetails",
    );
  const [[status], rows] = result.recordsets;
  if (status.Success !== 1) {
    return { success: false as const, message: status.Message };
  }
  return {
    success: true as const,
    message: status.Message,
    id: status.BasicDetailsId,
    items: rows.map(toBasicDetails),
  };
}
