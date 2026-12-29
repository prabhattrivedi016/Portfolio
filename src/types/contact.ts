export interface Contact {
  id: number;
  uniqueId: string;
  typeId: number;
  type: string;
  /** Email address, number or link */
  value: string;
  active: boolean;
  /** Position in the list, from 1 */
  sequence: number;
  createdBy: string;
  createdOn: string;
  modifiedBy: string;
  modifiedOn: string;
}

/** Row returned by dbo.usp_GetContact. */
export interface ContactRow {
  contactId: number;
  uniqueId: string;
  contactTypeId: number;
  contactType: string;
  contactValue: string;
  isActive: boolean;
  sequence: number;
  createdBy: string;
  createdOn: Date;
  lastModifiedBy: string | null;
  lastModifiedOn: Date | null;
}
