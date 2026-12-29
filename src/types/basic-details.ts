export interface BasicDetails {
  id: number;
  uniqueId: string;
  fullName: string;
  designation: string;
  /** For example "2000-08-15"; null when not given */
  dateOfBirth: string | null;
  /** For example "15 Aug 2000" */
  birthDateText: string;
  genderId: number | null;
  gender: string;
  address: string;
  about: string;
  /** Small JPEG as a data URL; empty when there is no photo */
  photo: string;
  active: boolean;
  /** Position in the list, from 1 */
  sequence: number;
  createdBy: string;
  createdOn: string;
  modifiedBy: string;
  modifiedOn: string;
}

/** Row returned by dbo.usp_GetBasicDetails. */
export interface BasicDetailsRow {
  basicDetailsId: number;
  uniqueId: string;
  fullName: string;
  designation: string;
  dateOfBirth: Date | null;
  genderId: number | null;
  gender: string | null;
  address: string;
  about: string;
  photo: string;
  isActive: boolean;
  sequence: number;
  createdBy: string;
  createdOn: Date;
  lastModifiedBy: string | null;
  lastModifiedOn: Date | null;
}
