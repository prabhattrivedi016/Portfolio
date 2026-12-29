export interface Education {
  id: number;
  uniqueId: string;
  degree: string;
  fieldOfStudy: string;
  institution: string;
  startYear: number;
  /** null while still studying */
  endYear: number | null;
  grade: string;
  active: boolean;
  /** Position in the list, from 1 */
  sequence: number;
  createdBy: string;
  createdOn: string;
  modifiedBy: string;
  modifiedOn: string;
}

/** Row returned by dbo.usp_GetEducation. */
export interface EducationRow {
  educationId: number;
  uniqueId: string;
  degree: string;
  fieldOfStudy: string;
  institution: string;
  startYear: number;
  endYear: number | null;
  grade: string;
  isActive: boolean;
  sequence: number;
  createdBy: string;
  createdOn: Date;
  lastModifiedBy: string | null;
  lastModifiedOn: Date | null;
}
