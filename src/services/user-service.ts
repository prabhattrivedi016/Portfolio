import "server-only";
import sql from "mssql";
import { formatIndiaDate } from "@/lib/date";
import { getDb } from "@/lib/db";
import type { SessionUser } from "@/types/auth";
import type { SaveStatus } from "@/types/save-status";
import type { User, UserRow } from "@/types/user";
import type { SaveUserValues } from "@/validation/user-schema";

function toUser(row: UserRow): User {
  return {
    id: row.userId,
    uniqueId: row.uniqueId,
    username: row.userName ?? "",
    firstName: row.firstName ?? "",
    middleName: row.middleName ?? "",
    lastName: row.lastName ?? "",
    gender: row.gender ?? "",
    dateOfBirth: row.dateOfBirth,
    contact: row.contact ?? "",
    email: row.email ?? "",
    address: row.address ?? "",
    github: row.github ?? "",
    linkedIn: row.linkedIn ?? "",
    active: row.isActive,
    createdBy: row.createdBy ?? "",
    createdOn: row.createdOn ? formatIndiaDate(row.createdOn) : "",
    modifiedBy: row.lastModifiedBy ?? "",
    modifiedOn: row.lastModifiedOn ? formatIndiaDate(row.lastModifiedOn) : "",
  };
}

/** Loads every user with dbo.usp_GetUser. */
export async function getUsers() {
  const db = await getDb();
  const result = await db.request().execute<UserRow>("dbo.usp_GetUser");
  return result.recordset.map(toUser);
}

/** Creates (id = 0) or updates (id > 0) a user with dbo.usp_SaveUser. */
export async function saveUser(values: SaveUserValues, savedBy: SessionUser) {
  const db = await getDb();
  const result = await db
    .request()
    .input("UserId", sql.Int, values.id)
    .input("UserName", sql.VarChar(50), values.username)
    .input("Password", sql.VarChar(128), values.password || null)
    .input("FirstName", sql.VarChar(50), values.firstName)
    .input("MiddleName", sql.VarChar(50), values.middleName)
    .input("LastName", sql.VarChar(50), values.lastName)
    .input("Gender", sql.VarChar(10), values.gender)
    .input(
      "DateOfBirth",
      sql.Date,
      values.dateOfBirth && new Date(values.dateOfBirth),
    )
    .input("Contact", sql.VarChar(10), values.contact)
    .input("Email", sql.VarChar(100), values.email)
    .input("Address", sql.VarChar(100), values.address)
    .input("Github", sql.VarChar(70), values.github)
    .input("LinkedIn", sql.VarChar(70), values.linkedIn)
    .input("IsActive", sql.Bit, values.active)
    .input("SavedById", sql.Int, savedBy.userId)
    .input("SavedByName", sql.VarChar(50), savedBy.username)
    .execute<[SaveStatus & { UserId: number }, UserRow]>("dbo.usp_SaveUser");
  const [[status], rows] = result.recordsets;
  if (status.Success !== 1) {
    return { success: false as const, message: status.Message };
  }
  return {
    success: true as const,
    message: status.Message,
    id: status.UserId,
    items: rows.map(toUser),
  };
}
