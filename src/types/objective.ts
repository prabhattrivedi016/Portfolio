export interface Objective {
  id: number;
  uniqueId: string;
  title: string;
  description: string;
  active: boolean;
  /** Position in the list, from 1 */
  sequence: number;
  createdBy: string;
  createdOn: string;
  modifiedBy: string;
  modifiedOn: string;
}

/** Row returned by dbo.usp_GetObjective. */
export interface ObjectiveRow {
  objectiveId: number;
  uniqueId: string;
  title: string;
  description: string;
  isActive: boolean;
  sequence: number;
  createdBy: string;
  createdOn: Date;
  lastModifiedBy: string | null;
  lastModifiedOn: Date | null;
}
