import "server-only";
import sql from "mssql";
import { formatIndiaDate } from "@/lib/date";
import { getDb } from "@/lib/db";
import type { SessionUser } from "@/types/auth";
import type { Contact, ContactRow } from "@/types/contact";
import type { SaveStatus } from "@/types/save-status";
import type { SaveContactValues } from "@/validation/contact-schema";

function toContact(row: ContactRow): Contact {
  return {
    id: row.contactId,
    uniqueId: row.uniqueId,
    typeId: row.contactTypeId,
    type: row.contactType,
    value: row.contactValue,
    active: row.isActive,
    sequence: row.sequence,
    createdBy: row.createdBy,
    createdOn: formatIndiaDate(row.createdOn),
    modifiedBy: row.lastModifiedBy ?? "",
    modifiedOn: row.lastModifiedOn ? formatIndiaDate(row.lastModifiedOn) : "",
  };
}

/** Loads every contact of one user with dbo.usp_GetContact. */
export async function getContacts(userId: number) {
  const db = await getDb();
  const result = await db
    .request()
    .input("UserId", sql.Int, userId)
    .execute<ContactRow>("dbo.usp_GetContact");
  return result.recordset.map(toContact);
}

/** Creates (id = 0) or updates (id > 0) a contact with dbo.usp_SaveContact. */
export async function saveContact(values: SaveContactValues, user: SessionUser) {
  const db = await getDb();
  const result = await db
    .request()
    .input("ContactId", sql.Int, values.id)
    .input("ContactTypeId", sql.Int, values.typeId)
    .input("ContactValue", sql.NVarChar(200), values.value)
    .input("IsActive", sql.Bit, values.active)
    .input("Sequence", sql.Int, values.sequence)
    .input("UserId", sql.Int, user.userId)
    .input("UserName", sql.VarChar(50), user.username)
    .execute<[SaveStatus & { ContactId: number }, ContactRow]>(
      "dbo.usp_SaveContact",
    );
  const [[status], rows] = result.recordsets;
  if (status.Success !== 1) {
    return { success: false as const, message: status.Message };
  }
  return {
    success: true as const,
    message: status.Message,
    id: status.ContactId,
    items: rows.map(toContact),
  };
}
