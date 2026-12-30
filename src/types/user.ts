/** A row of UserMaster; the password never leaves the database. */
export interface User {
  id: number;
  uniqueId: string;
  username: string;
  firstName: string;
  middleName: string;
  lastName: string;
  /** Empty when not given */
  gender: string;
  /** For example 2000-08-15, or null when not given */
  dateOfBirth: string | null;
  contact: string;
  email: string;
  address: string;
  github: string;
  linkedIn: string;
  active: boolean;
  createdBy: string;
  createdOn: string;
  modifiedBy: string;
  modifiedOn: string;
}

/** Row returned by dbo.usp_GetUser. */
export interface UserRow {
  userId: number;
  uniqueId: string;
  userName: string | null;
  firstName: string | null;
  middleName: string | null;
  lastName: string | null;
  gender: string | null;
  dateOfBirth: string | null;
  contact: string | null;
  email: string | null;
  address: string | null;
  github: string | null;
  linkedIn: string | null;
  isActive: boolean;
  createdBy: string | null;
  createdOn: Date | null;
  lastModifiedBy: string | null;
  lastModifiedOn: Date | null;
}
