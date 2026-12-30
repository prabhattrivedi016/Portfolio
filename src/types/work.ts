export interface Work {
  id: number;
  uniqueId: string;
  projectName: string;
  role: string;
  technologies: string;
  liveUrl: string;
  codeUrl: string;
  description: string;
  /** Addresses of the pictures, 5 at most */
  images: string[];
  active: boolean;
  /** Position in the list, from 1 */
  sequence: number;
  createdBy: string;
  createdOn: string;
  modifiedBy: string;
  modifiedOn: string;
}

/** Row returned by dbo.usp_GetWork. */
export interface WorkRow {
  workId: number;
  uniqueId: string;
  projectName: string;
  role: string;
  technologies: string;
  liveUrl: string;
  codeUrl: string;
  description: string;
  /** Separated by commas; null when there are none */
  imageIds: string | null;
  isActive: boolean;
  sequence: number;
  createdBy: string;
  createdOn: Date;
  lastModifiedBy: string | null;
  lastModifiedOn: Date | null;
}
