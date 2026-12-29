export interface Experience {
  id: number;
  uniqueId: string;
  jobTitle: string;
  company: string;
  location: string;
  /** Month, for example "2024-06" */
  startMonth: string;
  /** null for the current job */
  endMonth: string | null;
  description: string;
  active: boolean;
  /** Position in the list, from 1 */
  sequence: number;
  createdBy: string;
  createdOn: string;
  modifiedBy: string;
  modifiedOn: string;
}

/** Row returned by dbo.usp_GetExperience. */
export interface ExperienceRow {
  experienceId: number;
  uniqueId: string;
  jobTitle: string;
  company: string;
  location: string;
  startDate: Date;
  endDate: Date | null;
  description: string;
  isActive: boolean;
  sequence: number;
  createdBy: string;
  createdOn: Date;
  lastModifiedBy: string | null;
  lastModifiedOn: Date | null;
}
