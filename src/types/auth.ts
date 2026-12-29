/** Data stored inside the access token. */
export interface SessionUser {
  userId: number;
  username: string;
  /** loginHistory.sessionId of this login, used to log it out */
  sessionId: string;
}

/** Row returned by dbo.usp_UserLogin; a failed login also returns one, with Success = 0. */
export type LoginRow =
  | { Success: 0; Message: string }
  | { Success: 1; Message: string; UserId: number; RefreshToken: string };
