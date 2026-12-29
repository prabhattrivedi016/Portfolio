import "server-only";
import sql from "mssql";
import { getDb } from "@/lib/db";
import type { LoginRow } from "@/types/auth";

/** Checks the credentials with dbo.usp_UserLogin and loads the login details. */
export async function loginUser(username: string, password: string) {
  const db = await getDb();
  const login = await db
    .request()
    .input("userName", sql.NVarChar, username)
    .input("password", sql.NVarChar, password)
    .execute<LoginRow>("dbo.usp_UserLogin");
  const row = login.recordset[0];
  if (row?.Success !== 1) {
    return {
      success: false as const,
      message: row?.Message ?? "Invalid username or password",
    };
  }

  const details = await db
    .request()
    .input("userId", sql.Int, row.UserId)
    .input("refreshToken", sql.VarChar(64), row.RefreshToken).query<{
    userId: number;
    userName: string;
    sessionId: string;
    refreshTokenExpiresOn: Date;
  }>(`
      SELECT u.userId, u.userName, h.sessionId, h.refreshTokenExpiresOn
      FROM dbo.UserMaster u
      JOIN dbo.loginHistory h ON h.userId = u.userId
      WHERE u.userId = @userId
        AND h.refreshTokenHash = HASHBYTES('SHA2_256', @refreshToken)`);
  const { sessionId, refreshTokenExpiresOn, ...user } = details.recordset[0];

  return {
    success: true as const,
    message: row.Message,
    user,
    sessionId,
    refreshToken: row.RefreshToken,
    refreshTokenExpiresOn,
  };
}

/** Marks this login as logged out in loginHistory with dbo.usp_UserLogout. */
export async function logoutUser(userId: number, sessionId: string) {
  const db = await getDb();
  await db
    .request()
    .input("userId", sql.Int, userId)
    .input("sessionId", sql.UniqueIdentifier, sessionId)
    .execute("dbo.usp_UserLogout");
}

/** Saves when this login's access token runs out. */
export async function saveSessionExpiry(sessionId: string, expiresOn: Date) {
  const db = await getDb();
  await db
    .request()
    .input("sessionId", sql.UniqueIdentifier, sessionId)
    .input("expiresOn", sql.DateTime2, expiresOn).query(`
      UPDATE dbo.loginHistory
      SET sessionExpiresOn = @expiresOn
      WHERE sessionId = @sessionId`);
}

/** Marks every login whose time has run out as logged out. */
export async function closeExpiredSessions() {
  const db = await getDb();
  await db.request().query(`
    UPDATE dbo.loginHistory
    SET logoutOn = sessionExpiresOn,
        logoutType = 'EXPIRED',
        isActive = 0,
        modifiedOn = SYSUTCDATETIME()
    WHERE logoutOn IS NULL
      AND sessionExpiresOn <= SYSUTCDATETIME()`);
}
